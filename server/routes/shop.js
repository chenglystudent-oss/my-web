import { Router } from 'express';
import { Product, Order } from '../models.js';
import { auth, fail, pick, search } from '../auth.js';
const r = Router();
const fields = ['name', 'category', 'price', 'stock', 'image', 'description'];
const restock = items => Promise.all(items.map(i => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));

r.get('/products', async (req, res) => {
  const { q, category, sort } = req.query;
  const filter = { ...search(q, ['name', 'description']), ...(category && { category: String(category) }) };
  res.json(await Product.find(filter).sort({ low: 'price', high: '-price' }[sort] || '-createdAt'));
});
r.get('/products/:id', async (req, res) => res.json(await Product.findById(req.params.id) || fail(404, 'Product not found')));
r.post('/products', auth('admin'), async (req, res) => res.status(201).json(await Product.create(pick(req.body, fields))));
r.put('/products/:id', auth('admin'), async (req, res) =>
  res.json(await Product.findByIdAndUpdate(req.params.id, pick(req.body, fields), { new: true, runValidators: true })));
r.delete('/products/:id', auth('admin'), async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.json({}); });

// Prices come from the database, never from the browser.
r.post('/orders', auth('customer'), async (req, res) => {
  const { items, address, phone } = req.body || {};
  if (!Array.isArray(items) || !items.length) fail(400, 'Your cart is empty');
  const reserved = [];
  try {
    for (const { product, qty } of items) {
      if (!Number.isInteger(qty) || qty < 1) fail(400, 'Invalid quantity');
      const p = await Product.findOneAndUpdate({ _id: product, stock: { $gte: qty } }, { $inc: { stock: -qty } });
      if (!p) fail(409, 'An item in your cart does not have enough stock');
      reserved.push({ product: p._id, name: p.name, price: p.price, qty });
    }
    const total = reserved.reduce((sum, i) => sum + Math.round(i.price * 100) * i.qty, 0) / 100;
    res.status(201).json(await Order.create({ user: req.user._id, items: reserved, total, address, phone }));
  } catch (error) { await restock(reserved); throw error; }
});
r.get('/orders', auth('customer', 'admin'), async (req, res) =>
  res.json(await Order.find(req.user.role === 'admin' ? {} : { user: req.user._id }).populate('user', 'name email').sort('-createdAt')));
r.put('/orders/:id', auth('admin'), async (req, res) => {
  const order = await Order.findById(req.params.id) || fail(404, 'Order not found');
  if (order.status === 'Cancelled') fail(400, 'Cancelled orders cannot be changed');
  order.status = req.body?.status;
  await order.save();
  if (order.status === 'Cancelled') await restock(order.items);
  res.json(order);
});
export default r;
