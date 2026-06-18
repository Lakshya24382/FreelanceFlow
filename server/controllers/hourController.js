const HourLog = require('../models/HourLog');
const Project = require('../models/Project');
const Client = require('../models/Client');

const ownsProject = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return null;
  const client = await Client.findOne({ _id: project.clientId, userId });
  return client ? project : null;
};

exports.getHours = async (req, res) => {
  try {
    const project = await ownsProject(req.params.projectId, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const logs = await HourLog.find({ projectId: req.params.projectId });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addHour = async (req, res) => {
  try {
    const project = await ownsProject(req.params.projectId, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const log = new HourLog({ ...req.body, projectId: req.params.projectId });
    await log.save();
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
