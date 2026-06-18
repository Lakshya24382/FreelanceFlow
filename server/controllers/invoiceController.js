const Invoice = require('../models/Invoice');
const HourLog = require('../models/HourLog');
const Project = require('../models/Project');
const Client = require('../models/Client');

const ownsProject = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return null;
  const client = await Client.findOne({ _id: project.clientId, userId });
  return client ? project : null;
};

exports.getAllInvoices = async (req, res) => {
  try {
    const myClients = await Client.find({ userId: req.userId }).select('_id');
    const clientIds = myClients.map(c => c._id);

    const invoices = await Invoice.find({ clientId: { $in: clientIds } })
      .populate('clientId')
      .populate('projectId')
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/invoices/:projectId/uninvoiced — preview what a new invoice would bill
exports.getUninvoicedSummary = async (req, res) => {
  try {
    const project = await ownsProject(req.params.projectId, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const logs = await HourLog.find({ projectId: req.params.projectId, invoiced: false });
    const totalHours = logs.reduce((sum, l) => sum + l.hours, 0);
    const totalAmount = logs.reduce((sum, l) => sum + l.earnings, 0);

    res.json({ count: logs.length, totalHours, totalAmount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.generateInvoice = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await ownsProject(projectId, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const logs = await HourLog.find({ projectId, invoiced: false });
    if (logs.length === 0)
      return res.status(400).json({ message: 'No new uninvoiced hours for this project. Log hours first, or all hours are already billed.' });

    const totalHours = logs.reduce((sum, l) => sum + l.hours, 0);
    const totalAmount = logs.reduce((sum, l) => sum + l.earnings, 0);

    const invoice = await Invoice.create({ ...req.body, projectId, totalHours, totalAmount });

    await HourLog.updateMany(
      { _id: { $in: logs.map(l => l._id) } },
      { invoiced: true, invoiceId: invoice._id }
    );

    res.status(201).json(invoice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getInvoice = async (req, res) => {
  try {
    const project = await ownsProject(req.params.projectId, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const invoice = await Invoice.findOne({ projectId: req.params.projectId })
      .populate('clientId').populate('projectId');
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    const project = await ownsProject(invoice.projectId, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const allowed = ['status', 'dueDate', 'totalHours', 'totalAmount'];
    const updates = {};
    allowed.forEach(key => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });

    const updated = await Invoice.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('clientId').populate('projectId');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    const project = await ownsProject(invoice.projectId, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const updated = await Invoice.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/invoices/:id — also un-marks the hour logs so they can be re-billed
exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    const project = await ownsProject(invoice.projectId, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    await HourLog.updateMany({ invoiceId: invoice._id }, { invoiced: false, invoiceId: null });
    await Invoice.findByIdAndDelete(req.params.id);

    res.json({ message: 'Invoice deleted and hours released for re-billing' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
