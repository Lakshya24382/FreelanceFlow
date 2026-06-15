const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  clientId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  projectId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  totalHours:  { type: Number },
  totalAmount: { type: Number },
  status:      { type: String, enum: ['Unpaid', 'Paid', 'Overdue'], default: 'Unpaid' },
  dueDate:     { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);