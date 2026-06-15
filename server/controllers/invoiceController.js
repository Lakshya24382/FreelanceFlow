const Invoice = require('../models/Invoice');
const HourLog = require('../models/HourLog');

exports.generateInvoice = async (req, res) => {
  const { projectId } = req.params;
  const logs = await HourLog.find({ projectId });

  const totalHours = logs.reduce((sum, l) => sum + l.hours, 0);
  const totalAmount = logs.reduce((sum, l) => sum + l.earnings, 0);

  const invoice = await Invoice.create({
    ...req.body,
    projectId,
    totalHours,
    totalAmount,
  });
  res.status(201).json(invoice);
};

exports.getInvoice = async (req, res) => {
  const invoice = await Invoice.findOne({ projectId: req.params.projectId })
    .populate('clientId').populate('projectId');
  res.json(invoice);
};

exports.updateStatus = async (req, res) => {
  const invoice = await Invoice.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  res.json(invoice);
};