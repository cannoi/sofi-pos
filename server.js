const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

function readJson(file, defaultVal) {
  try {
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  } catch (e) {
    console.error('Error reading', file, e);
  }
  return defaultVal;
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

// Seed initial products if empty
let products = readJson(PRODUCTS_FILE, []);
if (products.length === 0) {
  products = [
    { id: 'p1', name: 'Cà phê sữa đá', price: 25000, stock: 50, category: "Đồ uống" },
    { id: 'p2', name: 'Bánh mì thịt nguội', price: 30000, stock: 30, category: "Đồ ăn" },
    { id: 'p3', name: 'Trà đào cam sả', price: 35000, stock: 40, category: "Đồ uống" },
    { id: 'p4', name: 'Nước suối Aquafina', price: 10000, stock: 100, category: "Giải khát" }
  ];
  writeJson(PRODUCTS_FILE, products);
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Products API
app.get('/api/products', (req, res) => {
  const list = readJson(PRODUCTS_FILE, []);
  res.json(list);
});

app.post('/api/products', (req, res) => {
  const { name, price, stock, category } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ error: 'Tên và giá sản phẩm là bắt buộc' });
  }
  const list = readJson(PRODUCTS_FILE, []);
  const newProduct = {
    id: 'p_' + Date.now(),
    name: name.trim(),
    price: Number(price) || 0,
    stock: Number(stock) || 0,
    category: category ? category.trim() : 'Khác'
  };
  list.push(newProduct);
  writeJson(PRODUCTS_FILE, list);
  res.json(newProduct);
});

app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, price, stock, category } = req.body;
  let list = readJson(PRODUCTS_FILE, []);
  const index = list.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  list[index] = {
    ...list[index],
    name: name !== undefined ? name.trim() : list[index].name,
    price: price !== undefined ? Number(price) || 0 : list[index].price,
    stock: stock !== undefined ? Number(stock) || 0 : list[index].stock,
    category: category !== undefined ? category.trim() : list[index].category
  };
  writeJson(PRODUCTS_FILE, list);
  res.json(list[index]);
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  let list = readJson(PRODUCTS_FILE, []);
  list = list.filter(p => p.id !== id);
  writeJson(PRODUCTS_FILE, list);
  res.json({ success: true });
});

// Orders API & Reports API
app.get('/api/orders', (req, res) => {
  const list = readJson(ORDERS_FILE, []);
  res.json(list);
});

app.get('/api/reports/revenue', (req, res) => {
  const orders = readJson(ORDERS_FILE, []);
  const dailyMap = {};
  const monthlyMap = {};

  orders.forEach(o => {
    const d = new Date(o.date);
    const dayKey = d.toISOString().split('T')[0]; // YYYY-MM-DD
    const monthKey = dayKey.substring(0, 7); // YYYY-MM

    const total = Number(o.total) || 0;

    if (!dailyMap[dayKey]) dailyMap[dayKey] = { date: dayKey, revenue: 0, count: 0 };
    dailyMap[dayKey].revenue += total;
    dailyMap[dayKey].count += 1;

    if (!monthlyMap[monthKey]) monthlyMap[monthKey] = { month: monthKey, revenue: 0, count: 0 };
    monthlyMap[monthKey].revenue += total;
    monthlyMap[monthKey].count += 1;
  });

  res.json({
    daily: Object.values(dailyMap).sort((a, b) => b.date.localeCompare(a.date)),
    monthly: Object.values(monthlyMap).sort((a, b) => b.month.localeCompare(a.month))
  });
});

app.post('/api/orders', (req, res) => {
  const { items, total, customerPaid, change } = req.body;
  if (!items || !items.length) {
    return res.status(400).json({ error: 'Giỏ hàng trống' });
  }
  
  const productsList = readJson(PRODUCTS_FILE, []);
  // Check stock and update
  for (const item of items) {
    const prod = productsList.find(p => p.id === item.id);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
    }
  }
  writeJson(PRODUCTS_FILE, productsList);

  const ordersList = readJson(ORDERS_FILE, []);
  const newOrder = {
    id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
    date: new Date().toISOString(),
    items,
    total: Number(total) || 0,
    customerPaid: Number(customerPaid) || 0,
    change: Number(change) || 0
  };
  ordersList.unshift(newOrder);
  writeJson(ORDERS_FILE, ordersList);
  res.json(newOrder);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Sofi POS running on port ${PORT}`);
});
