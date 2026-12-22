import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models.js';
import { auth, sign, fail, pick } from '../auth.js';
const r = Router();
const session = u => ({ token: sign(u), user: { ...u.toObject(), password: undefined } });

r.post('/register', async (req, res) => {
  const { password, role = 'customer' } = req.body || {};
  if (typeof password !== 'string' || password.length < 8) fail(400, 'Password needs at least 8 characters');
  if (!['customer', 'employer', 'jobseeker'].includes(role)) fail(400, 'Invalid role');
  const user = await User.create({ ...pick(req.body, ['name', 'email']), role, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});
r.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(String(password), user.password))) fail(401, 'Wrong email or password');
  res.json(session(user));
});
r.get('/me', auth(), (req, res) => res.json(req.user));
r.put('/me', auth(), async (req, res) => {
  req.user.set(pick(req.body, ['name', 'phone', 'address']));
  res.json(await req.user.save());
});
r.get('/users', auth('admin'), async (req, res) => res.json(await User.find().sort('-createdAt')));
export default r;
