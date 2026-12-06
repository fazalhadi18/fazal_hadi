import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.model.js';
import { ApiError, asyncHandler } from '../utils/helper.js';

const getToken = (req) => {
  const h = req.headers.authorization;
  return h && h.startsWith('Bearer ') ? h.slice(7) : null;
};

export const protect = asyncHandler(async (req, _res, next) => {
  const token = getToken(req);
  if (!token) throw new ApiError(401, 'Authentication required');
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Your session has expired. Please log in again.');
  }
  const admin = await Admin.findById(decoded.id);
  if (!admin) throw new ApiError(401, 'This account no longer exists');
  req.admin = admin;
  next();
});

export const restrictTo = (...roles) => (req, _res, next) =>
  roles.includes(req.admin?.role) ? next() : next(new ApiError(403, 'You do not have permission to do this'));

/** Attaches req.admin when a valid token is present; never fails. */
export const optionalAuth = async (req, _res, next) => {
  try {
    const token = getToken(req);
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.admin = await Admin.findById(decoded.id);
    }
  } catch {
    /* treat as anonymous */
  }
  next();
};

export const adminOnly = [protect, restrictTo('admin', 'superadmin')];
