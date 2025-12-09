const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_PATH = path.join(__dirname, 'licenses.db');
const SEED_PATH = path.join(__dirname, 'licenses_seed.txt');

async function seedDB() {
  try {
    const SQL = await initSqlJs();
    
    let data = null;
    if (fs.existsSync(DB_PATH)) {
      data = fs.readFileSync(DB_PATH);
    }
    
    const db = new SQL.Database(data);
    
    // Create table
    db.run(`CREATE TABLE IF NOT EXISTS licenses (
      code TEXT PRIMARY KEY,
      bound_to TEXT,
      bound_at TEXT
    )`);
    
    // Read codes
    const codes = fs.readFileSync(SEED_PATH, 'utf8')
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean);
    
    console.log(`Seeding ${codes.length} codes...`);
    
    // Insert codes
    for (const code of codes) {
      try {
        db.run('INSERT OR IGNORE INTO licenses(code) VALUES(?)', [code]);
      } catch (e) {
        console.warn(`Failed to insert code ${code}:`, e.message);
      }
    }
    
    // Save DB to file
    const data_out = db.export();
    const buffer = Buffer.from(data_out);
    fs.writeFileSync(DB_PATH, buffer);
    
    console.log(`Seeded ${codes.length} codes into ${DB_PATH}`);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seedDB();
