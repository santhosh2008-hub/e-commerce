import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Product, Order } from '../models/index.js';
import { protect, admin } from '../middleware/auth.js';
const r = Router();
const send = (u) => ({ _id: u._id, name: u.name, email: u.email, isAdmin: u.isAdmin,
  token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }) });
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => res.status(400).json({ message: e.message }));

// Auth
r.post('/auth/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) throw new Error('Email already registered');
  res.status(201).json(send(await User.create({ name, email, password: await bcrypt.hash(password, 10) })));
}));
r.post('/auth/login', wrap(async (req, res) => {
  const u = await User.findOne({ email: req.body.email });
  if (!u || !(await bcrypt.compare(req.body.password, u.password))) throw new Error('Wrong email or password');
  res.json(send(u));
}));

// Products
r.get('/products', wrap(async (req, res) => {
  const { q, category } = req.query, f = {};
  if (q) f.name = new RegExp(q, 'i');
  if (category) f.category = category;
  res.json(await Product.find(f).sort('-createdAt'));
}));
r.get('/products/:id', wrap(async (req, res) => res.json(await Product.findById(req.params.id))));
r.post('/products', protect, admin, wrap(async (req, res) => res.status(201).json(await Product.create(req.body))));
r.put('/products/:id', protect, admin, wrap(async (req, res) =>
  res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }))));
r.delete('/products/:id', protect, admin, wrap(async (req, res) => {
  await Product.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));

// Orders (prices are re-read from the DB, never trusted from the client)
r.post('/orders', protect, wrap(async (req, res) => {
  const items = [];
  for (const { product, qty } of req.body.items) {
    const p = await Product.findById(product);
    if (!p || p.stock < qty) throw new Error(`${p?.name || 'Item'} is out of stock`);
    p.stock -= qty; await p.save();
    items.push({ product: p._id, name: p.name, price: p.price, qty });
  }
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  res.status(201).json(await Order.create({ user: req.user._id, items, address: req.body.address, total }));
}));
r.get('/orders/mine', protect, wrap(async (req, res) => res.json(await Order.find({ user: req.user._id }).sort('-createdAt'))));
r.get('/orders', protect, admin, wrap(async (req, res) => res.json(await Order.find().populate('user', 'name email').sort('-createdAt'))));
export default r;
