const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const bodyParser = require("body-parser");

const app = express();
const PORT = 5000;

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// Database
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) console.error(err.message);
  console.log("✅ Connected to SQLite database");
});

// Buat tabel kalau belum ada
db.run(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    rank TEXT,
    level INTEGER,
    skins INTEGER,
    diamonds INTEGER,
    price INTEGER,
    image TEXT
  )
`);

// API ambil semua produk
app.get("/api/products", (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// API tambah produk
app.post("/api/products", (req, res) => {
  const { title, rank, level, skins, diamonds, price, image } = req.body;
  db.run(
    "INSERT INTO products (title, rank, level, skins, diamonds, price, image) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [title, rank, level, skins, diamonds, price, image],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

// API hapus produk
app.delete("/api/products/:id", (req, res) => {
  db.run("DELETE FROM products WHERE id = ?", req.params.id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// Routing ke halaman utama & admin
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index.html"));
});
app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public/admin.html"));
});

// Jalankan server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
