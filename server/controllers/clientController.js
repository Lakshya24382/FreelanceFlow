const Client = require('../models/Client');
const User = require('../models/User');
const ConnectionRequest = require('../models/ConnectionRequest');
const FreelancerLink = require('../models/FreelancerLink');

exports.getClients = async (req, res) => {
  const clients = await Client.find({ userId: req.userId });

  const pending = await ConnectionRequest.find({ fromUserId: req.userId, fromRole: 'freelancer', status: 'pending' })
    .populate('toUserId', 'name email');

  const pendingFormatted = pending.map(p => ({
    _id: `pending-${p._id}`,
    name: p.toUserId.name,
    email: p.toUserId.email,
    phone: '',
    company: '',
    pending: true,
  }));

  res.json([...clients, ...pendingFormatted]);
};

// POST /api/clients — now sends a connection request instead of creating directly
exports.createClient = async (req, res) => {
  try {
    const { email } = req.body;

    const clientUser = await User.findOne({ email, role: 'client' });
    if (!clientUser)
      return res.status(404).json({ message: 'No client account found with that email. Ask them to register first.' });

    const existingLink = await FreelancerLink.findOne({ clientUserId: clientUser._id, freelancerUserId: req.userId });
    if (existingLink) return res.status(400).json({ message: 'This client is already connected' });

    const existingReq = await ConnectionRequest.findOne({ fromUserId: req.userId, toUserId: clientUser._id });
    if (existingReq) return res.status(400).json({ message: `Request already ${existingReq.status}` });

    await ConnectionRequest.create({ fromUserId: req.userId, toUserId: clientUser._id, fromRole: 'freelancer' });
    res.status(201).json({ message: 'Request sent. Waiting for client to accept.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateClient = async (req, res) => {
  const client = await Client.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true }
  );
  res.json(client);
};

exports.deleteClient = async (req, res) => {
  const ConnectionRequest = require('../models/ConnectionRequest');
  const FreelancerLink = require('../models/FreelancerLink');

  const client = await Client.findOne({ _id: req.params.id, userId: req.userId });
  if (!client) return res.status(404).json({ message: 'Client not found' });

  const clientUser = await User.findOne({ email: client.email, role: 'client' });

  await Client.findOneAndDelete({ _id: req.params.id, userId: req.userId });

  if (clientUser) {
    await FreelancerLink.findOneAndDelete({ clientUserId: clientUser._id, freelancerUserId: req.userId });
    await ConnectionRequest.deleteMany({
      $or: [
        { fromUserId: req.userId, toUserId: clientUser._id },
        { fromUserId: clientUser._id, toUserId: req.userId },
      ],
    });
  }

  res.json({ message: 'Client removed' });
};
