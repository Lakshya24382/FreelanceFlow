const mongoose = require('mongoose');

const hourLogSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  date:      { type: Date, required: true },
  hours:     { type: Number, required: true, min: 0.1 },
  task:      { type: String, required: true },
  rate:      { type: Number, required: true, min: 0 },
  earnings:  { type: Number },
  invoiced:  { type: Boolean, default: false },
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },
}, { timestamps: true });

hourLogSchema.pre('save', function() {
  this.earnings = this.hours * this.rate;
});

module.exports = mongoose.model('HourLog', hourLogSchema);
