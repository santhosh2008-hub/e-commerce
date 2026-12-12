import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
export const protect = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    req.user = await User.findById(jwt.verify(token, process.env.JWT_SECRET).id).select('-password');
    if (!req.user) throw new Error();
    next();
  } catch { res.status(401).json({ message: 'Please sign in' }); }
};
export const admin = (req, res, next) =>
  req.user?.isAdmin ? next() : res.status(403).json({ message: 'Admins only' });
