import jwt from 'jsonwebtoken';
import { User } from './models.js';
export const sign = user => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
export const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
export const auth = (...roles) => async (req, res, next) => {
  try {
    const { id } = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(id);
  } catch { fail(401, 'Please sign in'); }
  if (!req.user) fail(401, 'Please sign in');
  if (roles.length && !roles.includes(req.user.role)) fail(403, 'You do not have access');
  next();
};
export const pick = (body = {}, keys) => Object.fromEntries(keys.filter(k => body[k] !== undefined).map(k => [k, body[k]]));
export const search = (value, fields) => value
  ? { $or: fields.map(f => ({ [f]: { $regex: String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } })) }
  : {};
