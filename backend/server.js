const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'db/invoices.db');

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const frontendPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendPath)) {
  app.use(express.static(frontendPath));
}

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

let db;

function initDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });
}

app.get('/api/invoices', (req, res) => {
  const { type, category, supplier, department, project, status, search } = req.query;
  let query = 'SELECT * FROM invoices WHERE 1=1';
  const params = [];

  if (type) { query += ' AND invoice_type = ?'; params.push(type); }
  if (category) { query += ' AND category = ?'; params.push(category); }
  if (supplier) { query += ' AND supplier_id = ?'; params.push(supplier); }
  if (department) { query += ' AND department = ?'; params.push(department); }
  if (project) { query += ' AND project = ?'; params.push(project); }
  if (status) { query += ' AND status = ?'; params.push(status); }
  if (search) { 
    query += ' AND (invoice_code LIKE ? OR invoice_number LIKE ? OR seller_name LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/invoices', (req, res) => {
  const invoice = req.body;
  const sql = `INSERT INTO invoices (
    invoice_code, invoice_number, invoice_date, invoice_type,
    seller_name, seller_tax_number, buyer_name, buyer_tax_number,
    amount, tax_amount, total_amount, items, status, certification_status,
    deduction_amount, receive_date, category, supplier_id, department,
    project, tags, file_path
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const params = [
    invoice.invoice_code, invoice.invoice_number, invoice.invoice_date, invoice.invoice_type,
    invoice.seller_name, invoice.seller_tax_number, invoice.buyer_name, invoice.buyer_tax_number,
    invoice.amount, invoice.tax_amount, invoice.total_amount, JSON.stringify(invoice.items || []),
    invoice.status || 'unverified', invoice.certification_status || 'uncertified',
    invoice.deduction_amount || 0, invoice.receive_date, invoice.category,
    invoice.supplier_id, invoice.department, invoice.project,
    JSON.stringify(invoice.tags || []), invoice.file_path
  ];

  db.run(sql, params, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, ...invoice });
  });
});

app.put('/api/invoices/:id', (req, res) => {
  const { id } = req.params;
  const invoice = req.body;
  const sql = `UPDATE invoices SET
    invoice_code = ?, invoice_number = ?, invoice_date = ?, invoice_type = ?,
    seller_name = ?, seller_tax_number = ?, buyer_name = ?, buyer_tax_number = ?,
    amount = ?, tax_amount = ?, total_amount = ?, items = ?, status = ?,
    certification_status = ?, deduction_amount = ?, receive_date = ?, category = ?,
    supplier_id = ?, department = ?, project = ?, tags = ?, file_path = ?,
    updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`;

  const params = [
    invoice.invoice_code, invoice.invoice_number, invoice.invoice_date, invoice.invoice_type,
    invoice.seller_name, invoice.seller_tax_number, invoice.buyer_name, invoice.buyer_tax_number,
    invoice.amount, invoice.tax_amount, invoice.total_amount, JSON.stringify(invoice.items || []),
    invoice.status, invoice.certification_status, invoice.deduction_amount,
    invoice.receive_date, invoice.category, invoice.supplier_id, invoice.department,
    invoice.project, JSON.stringify(invoice.tags || []), invoice.file_path, id
  ];

  db.run(sql, params, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id, ...invoice });
  });
});

app.delete('/api/invoices/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM invoices WHERE id = ?', id, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ success: true });
  });
});

app.post('/api/invoices/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }
  res.json({
    file_path: req.file.path,
    filename: req.file.filename,
    originalname: req.file.originalname
  });
});

app.post('/api/invoices/batch', (req, res) => {
  const { invoices, action } = req.body;
  if (action === 'verify') {
    const sql = 'UPDATE invoices SET status = ? WHERE id = ?';
    invoices.forEach(id => {
      db.run(sql, ['verified', id]);
    });
    res.json({ success: true, message: 'Batch verify completed' });
  } else if (action === 'archive') {
    const sql = 'UPDATE invoices SET status = ? WHERE id = ?';
    invoices.forEach(id => {
      db.run(sql, ['archived', id]);
    });
    res.json({ success: true, message: 'Batch archive completed' });
  } else if (action === 'delete') {
    const sql = 'DELETE FROM invoices WHERE id = ?';
    invoices.forEach(id => {
      db.run(sql, [id]);
    });
    res.json({ success: true, message: 'Batch delete completed' });
  }
});

app.get('/api/suppliers', (req, res) => {
  db.all('SELECT * FROM suppliers ORDER BY name', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/suppliers', (req, res) => {
  const supplier = req.body;
  const sql = `INSERT INTO suppliers (name, tax_number, address, phone, total_invoiced, total_paid, total_uninvoiced)
    VALUES (?, ?, ?, ?, ?, ?, ?)`;
  db.run(sql, [
    supplier.name, supplier.tax_number, supplier.address, supplier.phone,
    supplier.total_invoiced || 0, supplier.total_paid || 0, supplier.total_uninvoiced || 0
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, ...supplier });
  });
});

app.put('/api/suppliers/:id', (req, res) => {
  const { id } = req.params;
  const supplier = req.body;
  const sql = `UPDATE suppliers SET name = ?, tax_number = ?, address = ?, phone = ?,
    total_invoiced = ?, total_paid = ?, total_uninvoiced = ? WHERE id = ?`;
  db.run(sql, [
    supplier.name, supplier.tax_number, supplier.address, supplier.phone,
    supplier.total_invoiced, supplier.total_paid, supplier.total_uninvoiced, id
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id, ...supplier });
  });
});

app.get('/api/suppliers/:id/invoices', (req, res) => {
  const { id } = req.params;
  db.all('SELECT * FROM invoices WHERE supplier_id = ? ORDER BY created_at DESC', id, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.get('/api/categories', (req, res) => {
  const { type } = req.query;
  let query = 'SELECT * FROM categories';
  const params = [];
  if (type) {
    query += ' WHERE type = ?';
    params.push(type);
  }
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/categories', (req, res) => {
  const { name, type } = req.body;
  db.run('INSERT INTO categories (name, type) VALUES (?, ?)', [name, type], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, name, type });
  });
});

app.get('/api/stats', (req, res) => {
  db.all(`
    SELECT 
      COUNT(*) as total_invoices,
      SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END) as verified_invoices,
      SUM(CASE WHEN certification_status = 'certified' THEN 1 ELSE 0 END) as certified_invoices,
      SUM(total_amount) as total_amount,
      SUM(tax_amount) as total_tax,
      SUM(deduction_amount) as total_deduction
    FROM invoices
  `, (err, stats) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(stats[0]);
  });
});

app.get('/api', (req, res) => {
  res.json({ message: '电子发票管理系统API' });
});

app.get('*', (req, res) => {
  const indexPath = path.join(frontendPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.json({ message: '电子发票管理系统API' });
  }
});

async function startServer() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
  }
}

startServer();
