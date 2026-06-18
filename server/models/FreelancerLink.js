const mongoose = require('mongoose');

const freelancerLinkSchema = new mongoose.Schema({
  clientUserId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  freelancerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

freelancerLinkSchema.index({ clientUserId: 1, freelancerUserId: 1 }, { unique: true });

module.exports = mongoose.model('FreelancerLink', freelancerLinkSchema);
