require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');
const initSqlJs = require('sql.js');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'licenses.db');
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'change-me-to-secure-token';
const PORT = process.env.PORT || 4000;

const app = express();
app.use(helmet());
app.use(cors());
app.use(bodyParser.json());

let db = null;

// Initialize SQL.js and load/create database
async function initDB() {
  const SQL = await initSqlJs();
  
  let data = null;
  if (fs.existsSync(DB_PATH)) {
    data = fs.readFileSync(DB_PATH);
  }
  
  db = new SQL.Database(data);
  
  // Create table if not exists
  db.run(`CREATE TABLE IF NOT EXISTS licenses (
    code TEXT PRIMARY KEY,
    bound_to TEXT,
    bound_at TEXT
  )`);
  
  saveDB();
}

// Save DB to file
function saveDB() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

// Helper: get license
function getLicense(code) {
  try {
    const stmt = db.prepare('SELECT code, bound_to, bound_at FROM licenses WHERE code = ?');
    stmt.bind([code]);
    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return row;
    }
    stmt.free();
    return null;
  } catch (e) {
    console.error('getLicense error', e);
    return null;
  }
}

// Activate (bind) a code to a binding string
app.post('/api/activate', (req, res) => {
  const { code, binding } = req.body || {};
  if (!code || !binding) return res.status(400).json({ success: false, message: 'code and binding required' });

  const lic = getLicense(code);
  if (!lic) return res.status(404).json({ success: false, message: 'code not found' });

  // If not bound, bind now
  if (!lic.bound_to) {
    const now = new Date().toISOString();
    try {
      db.run('UPDATE licenses SET bound_to = ?, bound_at = ? WHERE code = ?', [binding, now, code]);
      saveDB();
      return res.json({ success: true, message: 'bound', code, bound_to: binding, bound_at: now });
    } catch (e) {
      console.error('bind error', e);
      return res.status(500).json({ success: false, message: 'bind failed' });
    }
  }

  // If already bound to same binding, ok
  if (lic.bound_to === binding) {
    return res.json({ success: true, message: 'already_bound', code, bound_to: lic.bound_to, bound_at: lic.bound_at });
  }

  // Already bound to different binding
  return res.status(409).json({ success: false, message: 'already_bound_elsewhere', code, bound_to: lic.bound_to, bound_at: lic.bound_at });
});

// Check status
app.get('/api/status/:code', (req, res) => {
  const code = req.params.code;
  const lic = getLicense(code);
  if (!lic) return res.status(404).json({ success: false, message: 'code not found' });
  return res.json({ success: true, code: lic.code, bound_to: lic.bound_to, bound_at: lic.bound_at });
});

// Admin unbind
app.post('/api/unbind', (req, res) => {
  const { code, admin_token } = req.body || {};
  if (!admin_token || admin_token !== ADMIN_TOKEN) return res.status(401).json({ success: false, message: 'unauthorized' });
  if (!code) return res.status(400).json({ success: false, message: 'code required' });

  const lic = getLicense(code);
  if (!lic) return res.status(404).json({ success: false, message: 'code not found' });

  try {
    db.run('UPDATE licenses SET bound_to = NULL, bound_at = NULL WHERE code = ?', [code]);
    saveDB();
    return res.json({ success: true, message: 'unbound', code });
  } catch (e) {
    console.error('unbind error', e);
    return res.status(500).json({ success: false, message: 'unbind failed' });
  }
});

// Admin list
app.get('/api/list', (req, res) => {
  try {
    const stmt = db.prepare('SELECT code, bound_to, bound_at FROM licenses ORDER BY code LIMIT 1000');
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();
    return res.json({ success: true, count: rows.length, rows });
  } catch (e) {
    console.error('list error', e);
    return res.status(500).json({ success: false, message: 'list failed' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`License server listening on port ${PORT}`);
    console.log(`DB path: ${DB_PATH}`);
  });
}).catch(err => {
  console.error('Failed to initialize DB:', err);
  process.exit(1);
});
