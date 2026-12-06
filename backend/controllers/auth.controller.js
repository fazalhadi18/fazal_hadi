import Admin from '../models/Admin.model.js';
import { ApiError, asyncHandler, signToken } from '../utils/helper.js';

const publicAdmin = (a) => ({ id: a._id, name: a.name, email: a.email, role: a.role });

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
  // Same message for unknown email and wrong password.
  if (!admin || !(await admin.comparePassword(password))) throw new ApiError(401, 'Invalid email or password');
  res.json({ success: true, token: signToken(admin), admin: publicAdmin(admin) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, admin: publicAdmin(req.admin) });
});

// JWTs are stateless: the client discards the token. This endpoint exists for a clean API contract.
export const logout = asyncHandler(async (_req, res) => {
  res.json({ success: true, message: 'Logged out' });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.comparePassword(currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  admin.password = newPassword;
  await admin.save();
  res.json({ success: true, message: 'Password updated' });
});
