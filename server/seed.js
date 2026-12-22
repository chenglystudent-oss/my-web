import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connect } from './db.js';
import { User } from './models.js';
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
await connect();
await User.findOneAndUpdate({ email }, { name: 'Admin', role: 'admin', password: await bcrypt.hash(password, 10) }, { upsert: true });
console.log('Admin ready:', email);
await mongoose.disconnect();
