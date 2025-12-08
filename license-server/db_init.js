const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'licenses.db');
const SEED_PATH = path.join(__dirname, 'licenses_seed.txt');

const db = new Database(DB_PATH);

db.prepare(`CREATE TABLE IF NOT EXISTS licenses (
  code TEXT PRIMARY KEY,
  bound_to TEXT,
  bound_at TEXT
)`).run();

const codes = fs.readFileSync(SEED_PATH, 'utf8')
  .split(/\r?\n/)
  .map(s => s.trim())
  .filter(Boolean);

const insert = db.prepare('INSERT OR IGNORE INTO licenses(code) VALUES(?)');
const insertMany = db.transaction((arr) => {
  for (const c of arr) insert.run(c);
});

insertMany(codes);
console.log(`Seeded ${codes.length} codes into ${DB_PATH}`);
