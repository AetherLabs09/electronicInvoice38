const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../db/invoices.db');
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_code TEXT,
    invoice_number TEXT,
    invoice_date TEXT,
    invoice_type TEXT,
    seller_name TEXT,
    seller_tax_number TEXT,
    buyer_name TEXT,
    buyer_tax_number TEXT,
    amount REAL,
    tax_amount REAL,
    total_amount REAL,
    items TEXT,
    status TEXT DEFAULT 'unverified',
    certification_status TEXT DEFAULT 'uncertified',
    deduction_amount REAL DEFAULT 0,
    receive_date TEXT,
    category TEXT,
    supplier_id INTEGER,
    department TEXT,
    project TEXT,
    tags TEXT,
    file_path TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    tax_number TEXT,
    address TEXT,
    phone TEXT,
    total_invoiced REAL DEFAULT 0,
    total_paid REAL DEFAULT 0,
    total_uninvoiced REAL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    type TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`INSERT OR IGNORE INTO categories (name, type) VALUES 
    ('电子发票', 'invoice_type'),
    ('电子专票', 'invoice_type'),
    ('电子普票', 'invoice_type'),
    ('财政电子票据', 'invoice_type')`);

  console.log('Database initialized successfully!');
  db.close();
});
