// Usage:  npm run create-admin
//     or  node scripts/createAdmin.js "Fazal Hadi" you@email.com "a-long-password"
// Creates the first admin (and seeds default categories + portfolio content). There is NO public registration.
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../database/connectDB.js';
import Admin from '../models/Admin.model.js';
import Category from '../models/Category.model.js';
import Portfolio from '../models/Portfolio.model.js';
import { defaultCategories, defaultPortfolio } from '../utils/helper.js';

const [, , argName, argEmail, argPassword] = process.argv;
const name = argName || process.env.ADMIN_NAME || 'Fazal Hadi';
const email = (argEmail || process.env.ADMIN_EMAIL || '').toLowerCase();
const password = argPassword || process.env.ADMIN_PASSWORD || '';

try {
  if (!email || password.length < 10 || password === 'change_this_to_a_long_password') {
    throw new Error('Provide a real email and a password of at least 10 characters (args or ADMIN_* in .env).');
  }
  await connectDB();
  if (await Admin.findOne({ email })) {
    console.log(`Admin ${email} already exists. Nothing changed.`);
  } else {
    await Admin.create({ name, email, password, role: 'superadmin' });
    console.log(`Admin created: ${email}`);
  }
  if ((await Category.countDocuments()) === 0) { await Category.insertMany(defaultCategories); console.log('Default categories added.'); }
  if ((await Portfolio.countDocuments()) === 0) { await Portfolio.create(defaultPortfolio); console.log('Default portfolio content added.'); }
  console.log('Done. You can now remove ADMIN_PASSWORD from .env.');
} catch (err) {
  console.error('Failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
