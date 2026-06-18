const router = require('express').Router();
const auth = require('../middleware/auth');
const ConnectionRequest = require('../models/ConnectionRequest');
const FreelancerLink = require('../models/FreelancerLink');
const Client = require('../models/Client');
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const User = require('../models/User');

router.use(auth);

const clientOnly = (req, res, next) => {
  if (req.userRole !== 'client') return res.status(403).json({ message: 'Access denied' });
  next();
};
router.use(clientOnly);

router.get('/freelancers', async (req, res) => {
  try {
    const links = await FreelancerLink.find({ clientUserId: req.userId }).populate('freelancerUserId', '-passwordHash');
    res.json(links.map(l => l.freelancerUserId));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/freelancers', async (req, res) => {
  try {
    const { email } = req.body;
    const freelancer = await User.findOne({ email, role: 'freelancer' });
    if (!freelancer) return res.status(404).json({ message: 'No freelancer found with that email' });

    const existingLink = await FreelancerLink.findOne({ clientUserId: req.userId, freelancerUserId: freelancer._id });
    if (existingLink) return res.status(400).json({ message: 'Already connected to this freelancer' });

    const existingReq = await ConnectionRequest.findOne({ fromUserId: req.userId, toUserId: freelancer._id });
    if (existingReq) return res.status(400).json({ message: `Request already ${existingReq.status}` });

    await ConnectionRequest.create({ fromUserId: req.userId, toUserId: freelancer._id, fromRole: 'client' });
    res.status(201).json({ message: 'Request sent. Waiting for freelancer to accept.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/freelancers/:id', async (req, res) => {
  try {
    await FreelancerLink.findOneAndDelete({ clientUserId: req.userId, freelancerUserId: req.params.id });
    await ConnectionRequest.deleteMany({
      $or: [
        { fromUserId: req.userId, toUserId: req.params.id },
        { fromUserId: req.params.id, toUserId: req.userId },
      ],
    });
    res.json({ message: 'Freelancer removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/requests', async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({ toUserId: req.userId, status: 'pending', fromRole: 'freelancer' })
      .populate('fromUserId', 'name email');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/requests/:id', async (req, res) => {
  try {
    const { action } = req.body;
    const request = await ConnectionRequest.findOne({ _id: req.params.id, toUserId: req.userId });
    if (!request) return res.status(404).json({ message: 'Request not found' });

    request.status = action === 'accept' ? 'accepted' : 'declined';
    await request.save();

    if (action === 'accept') {
      await FreelancerLink.create({ clientUserId: req.userId, freelancerUserId: request.fromUserId });

      // Auto-create a Client record on the freelancer's side too
      const me = await User.findById(req.userId);
      const existingClient = await Client.findOne({ userId: request.fromUserId, email: me.email });
      if (!existingClient) {
        await Client.create({
          userId: request.fromUserId,
          name: me.name,
          email: me.email,
        });
      }
    }
    res.json({ message: `Request ${request.status}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const getMyClientRecords = async (req) => {
  const me = await User.findById(req.userId);
  const links = await FreelancerLink.find({ clientUserId: req.userId });
  const freelancerIds = links.map(l => l.freelancerUserId);
  return Client.find({ userId: { $in: freelancerIds }, email: me.email });
};

router.get('/projects', async (req, res) => {
  try {
    const clientRecords = await getMyClientRecords(req);
    const clientIds = clientRecords.map(c => c._id);
    const projects = await Project.find({ clientId: { $in: clientIds } })
      .populate({ path: 'clientId', populate: { path: 'userId', select: 'name email' } });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/invoices', async (req, res) => {
  try {
    const clientRecords = await getMyClientRecords(req);
    const clientIds = clientRecords.map(c => c._id);
    const invoices = await Invoice.find({ clientId: { $in: clientIds } })
      .populate('projectId')
      .populate({ path: 'clientId', populate: { path: 'userId', select: 'name email' } });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
