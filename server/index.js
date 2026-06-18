require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',          require('./routes/auth'));
app.use('/api/clients',       require('./routes/clients'));
app.use('/api/projects',      require('./routes/projects'));
app.use('/api/hours',         require('./routes/hours'));
app.use('/api/invoices',      require('./routes/invoices'));
app.use('/api/ai',            require('./routes/ai'));
app.use('/api/client-portal', require('./routes/clientPortal'));
app.use('/api/freelancer-portal', require('./routes/freelancerPortal'));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

app.listen(5001, '0.0.0.0', () => {
  console.log('Server running on port 5001');
});
