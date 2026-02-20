require('dotenv').config();
const express = require('express');
const cors = require('cors');
const config = require('./config');

const authRoutes = require('./routes/auth');
const gamesRoutes = require('./routes/games');
const intelligenceRoutes = require('./routes/intelligence');
const employabilityRoutes = require('./routes/employability');
const analyticsRoutes = require('./routes/analytics');
const adminRoutes = require('./routes/admin');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/games', gamesRoutes);
app.use('/api/intelligence', intelligenceRoutes);
app.use('/api/employability', employabilityRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true, storage: config.useJsonStorage ? 'json' : 'mongodb' }));

app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message || 'Internal error' });
});

const PORT = config.port;
app.listen(PORT, () => {
  console.log(`Gamify Learning API running on http://localhost:${PORT}`);
  if (config.useJsonStorage) console.log('Using JSON storage (data/ folder)');
});
