const HourLog = require('../models/HourLog');

exports.getHours = async (req, res) => {
  const logs = await HourLog.find({ projectId: req.params.projectId });
  res.json(logs);
};

exports.addHour = async (req, res) => {
  const log = new HourLog({ ...req.body, projectId: req.params.projectId });
  await log.save();
  res.status(201).json(log);
};