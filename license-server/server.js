require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'licenses.db');
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'change-me-to-secure-token';
const PORT = process.env.PORT || 4000;

const app = express();
app.use(helmet());
app.use(cors());
app.use(bodyParser.json());

const db = new Database(DB_PATH);

// Ensure table exists
db.prepare(`CREATE TABLE IF NOT EXISTS licenses (
  code TEXT PRIMARY KEY,
  bound_to TEXT,
  bound_at TEXT
)`).run();

// Helper: get license
function getLicense(code) {
  return db.prepare('SELECT code, bound_to, bound_at FROM licenses WHERE code = ?').get(code);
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
    db.prepare('UPDATE licenses SET bound_to = ?, bound_at = ? WHERE code = ?').run(binding, now, code);
    return res.json({ success: true, message: 'bound', code, bound_to: binding, bound_at: now });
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

  db.prepare('UPDATE licenses SET bound_to = NULL, bound_at = NULL WHERE code = ?').run(code);
  return res.json({ success: true, message: 'unbound', code });
});

// Admin list (paginated optional)
app.get('/api/list', (req, res) => {
  const rows = db.prepare('SELECT code, bound_to, bound_at FROM licenses ORDER BY code LIMIT 1000').all();
  return res.json({ success: true, count: rows.length, rows });
});

app.listen(PORT, () => {
  console.log(`License server listening on port ${PORT}`);
  console.log(`DB path: ${DB_PATH}`);
});
