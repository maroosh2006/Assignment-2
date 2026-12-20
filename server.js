require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const booksRouter = require('./routes/books');

const app = express();
const port = process.env.PORT || 3000;

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Online Bookstore Management API', status: 'running' }));
app.use('/api/books', booksRouter);

app.use((req, res) => res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: 'Validation failed', details: Object.values(error.errors).map((item) => item.message) });
  }
  if (error.name === 'CastError') return res.status(400).json({ error: 'Invalid data format' });
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    app.listen(port, () => console.log(`API running at http://localhost:${port}`));
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) startServer();
module.exports = app;
