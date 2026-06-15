const mongoose = require('mongoose');

const hourLogSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  date:      { type: Date, required: true },
  hours:     { type: Number, required: true },
  task:      { type: String, required: true },
  rate:      { type: Number, required: true },
  earnings:  { type: Number },
}, { timestamps: true });

hourLogSchema.pre('save', function() {
  this.earnings = this.hours * this.rate;
});

module.exports = mongoose.model('HourLog', hourLogSchema);
