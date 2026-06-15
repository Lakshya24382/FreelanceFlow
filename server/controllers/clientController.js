const Client = require('../models/Client');

exports.getClients = async (req, res) => {
  const clients = await Client.find({ userId: req.userId });
  res.json(clients);
};

exports.createClient = async (req, res) => {
  const client = await Client.create({ ...req.body, userId: req.userId });
  res.status(201).json(client);
};

exports.updateClient = async (req, res) => {
  const client = await Client.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true }
  );
  res.json(client);
};

exports.deleteClient = async (req, res) => {
  await Client.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  res.json({ message: 'Client deleted' });
};