const Project = require('../models/Project');
const Client = require('../models/Client');

// Helper: confirms this client belongs to the logged-in freelancer
const ownsClient = async (clientId, userId) => {
  return Client.findOne({ _id: clientId, userId });
};

// Helper: confirms this project's client belongs to the logged-in freelancer
const ownsProject = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return null;
  const client = await Client.findOne({ _id: project.clientId, userId });
  return client ? project : null;
};

exports.getProjects = async (req, res) => {
  try {
    const client = await ownsClient(req.params.clientId, req.userId);
    if (!client) return res.status(403).json({ message: 'Access denied' });

    const projects = await Project.find({ clientId: req.params.clientId });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const client = await ownsClient(req.params.clientId, req.userId);
    if (!client) return res.status(403).json({ message: 'Access denied' });

    const project = await Project.create({ ...req.body, clientId: req.params.clientId });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const project = await ownsProject(req.params.id, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await ownsProject(req.params.id, req.userId);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
