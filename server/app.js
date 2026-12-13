const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/medicines', require('./routes/medicines'));
app.use('/api/members', require('./routes/members'));
app.use('/api/doses', require('./routes/doses'));
app.use('/api/alerts', require('./routes/alerts'));

app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
