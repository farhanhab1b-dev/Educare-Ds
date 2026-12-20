require('dotenv').config();

// ── Override DNS to use Google/Cloudflare (bypass ISP SRV block) ──────────────
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1', '1.0.0.1']);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth',           require('./routes/auth'));
app.use('/api/admin',          require('./routes/admin'));
app.use('/api/classes',        require('./routes/classes'));
app.use('/api/assignments',    require('./routes/assignments'));
app.use('/api/progress',       require('./routes/progress'));
app.use('/api/scores',         require('./routes/scores'));
app.use('/api/speech',         require('./routes/speech'));
app.use('/api/schedule',       require('./routes/schedule'));

// Health check
app.get('/api/health', (req, res) => res.json({
  status: 'ok',
  message: 'EduCare-DS API running',
  db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
}));

const PORT = process.env.PORT || 5000;

const URIS = [
  process.env.MONGO_URI,
  'mongodb://127.0.0.1:27017/EduCare-DS',
].filter(Boolean);

async function tryConnect(uris) {
  for (const uri of uris) {
    const label = uri.includes('mongodb+srv') ? 'MongoDB Atlas' : 'Local MongoDB';
    try {
      console.log(`⏳ Trying ${label}...`);
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      console.log(`✅ Connected to ${label}`);
      return true;
    } catch (err) {
      console.warn(`⚠️  ${label} failed: ${err.message}`);
    }
  }
  return false;
}

tryConnect(URIS).then((connected) => {
  app.listen(PORT, () => {
    console.log(`\n🚀 EduCare-DS server → http://localhost:${PORT}`);
    console.log(`   DB: ${connected ? '✅ MongoDB connected' : '❌ No DB — check Atlas or install MongoDB locally'}`);
    if (!connected) {
      console.log('\n   ── Fix options ──────────────────────────────────');
      console.log('   1. Atlas → Network Access → Add 0.0.0.0/0');
      console.log('   2. Install MongoDB: https://www.mongodb.com/try/download/community');
      console.log('   ─────────────────────────────────────────────────\n');
    }
  });
});
