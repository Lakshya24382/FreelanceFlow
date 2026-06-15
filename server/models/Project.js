const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const projectSchema = new mongoose.Schema({
  clientId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  title:       { type: String, required: true },
  description: { type: String },
  status:      { type: String, enum: ['Active', 'On Hold', 'Completed'], default: 'Active' },
  deadline:    { type: Date },
  milestones:  [milestoneSchema],
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);