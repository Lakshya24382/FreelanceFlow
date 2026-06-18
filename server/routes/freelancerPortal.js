const router = require('express').Router();
const auth = require('../middleware/auth');
const ConnectionRequest = require('../models/ConnectionRequest');
const FreelancerLink = require('../models/FreelancerLink');
const Client = require('../models/Client');
const User = require('../models/User');

router.use(auth);

const freelancerOnly = (req, res, next) => {
  if (req.userRole !== 'freelancer') return res.status(403).json({ message: 'Access denied' });
  next();
};
router.use(freelancerOnly);

// POST /api/freelancer-portal/clients — send a request to a client
router.post('/clients', async (req, res) => {
  try {
    const { email } = req.body;
    const client = await User.findOne({ email, role: 'client' });
    if (!client) return res.status(404).json({ message: 'No client account found with that email' });

    const existingLink = await FreelancerLink.findOne({ clientUserId: client._id, freelancerUserId: req.userId });
    if (existingLink) return res.status(400).json({ message: 'Already connected to this client' });

    const existingReq = await ConnectionRequest.findOne({ fromUserId: req.userId, toUserId: client._id });
    if (existingReq) return res.status(400).json({ message: `Request already ${existingReq.status}` });

    await ConnectionRequest.create({ fromUserId: req.userId, toUserId: client._id, fromRole: 'freelancer' });
    res.status(201).json({ message: 'Request sent. Waiting for client to accept.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/freelancer-portal/requests — pending requests from clients
router.get('/requests', async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({ toUserId: req.userId, status: 'pending', fromRole: 'client' })
      .populate('fromUserId', 'name email');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/freelancer-portal/requests/:id — accept or decline
router.patch('/requests/:id', async (req, res) => {
  try {
    const { action } = req.body;
    const request = await ConnectionRequest.findOne({ _id: req.params.id, toUserId: req.userId });
    if (!request) return res.status(404).json({ message: 'Request not found' });

    request.status = action === 'accept' ? 'accepted' : 'declined';
    await request.save();

    if (action === 'accept') {
      await FreelancerLink.create({ clientUserId: request.fromUserId, freelancerUserId: req.userId });

      // Auto-create a Client record so Projects/Invoices/Hours work immediately
      const clientUser = await User.findById(request.fromUserId);
      const existingClient = await Client.findOne({ userId: req.userId, email: clientUser.email });
      if (!existingClient) {
        await Client.create({
          userId: req.userId,
          name: clientUser.name,
          email: clientUser.email,
        });
      }
    }
    res.json({ message: `Request ${request.status}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/freelancer-portal/clients/:id — remove a connected client
router.delete('/clients/:id', async (req, res) => {
  try {
    await FreelancerLink.findOneAndDelete({ clientUserId: req.params.id, freelancerUserId: req.userId });
    await ConnectionRequest.deleteMany({
      $or: [
        { fromUserId: req.userId, toUserId: req.params.id },
        { fromUserId: req.params.id, toUserId: req.userId },
      ],
    });
    res.json({ message: 'Client removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
