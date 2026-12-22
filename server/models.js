import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = name => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const str = { type: String, required: true, trim: true };
const make = (name, fields) => model(name, new Schema(fields, { timestamps: true }));

export const User = make('User', {
  name: str, email: { ...str, unique: true, lowercase: true }, password: { ...str, select: false },
  role: { type: String, enum: ['admin', 'customer', 'employer', 'jobseeker'], default: 'customer' },
  phone: String, address: String,
});
export const Product = make('Product', {
  name: str, category: { type: String, enum: ['Perfumes', 'Cosmetics', 'Accessories', 'Recipe Kits'], required: true },
  price: { type: Number, required: true, min: 0 }, stock: { type: Number, default: 0, min: 0 },
  image: String, description: String,
});
export const Order = make('Order', {
  user: ref('User'), items: [{ product: ref('Product'), name: String, price: Number, qty: Number }],
  total: Number, address: str, phone: str,
  status: { type: String, enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'], default: 'Pending' },
});
export const Job = make('Job', { employer: ref('User'), title: str, company: str, location: str, salary: String, description: str });
const application = new Schema({
  job: ref('Job'), seeker: ref('User'), resume: str, coverLetter: String,
  status: { type: String, enum: ['Submitted', 'Shortlisted', 'Rejected', 'Hired'], default: 'Submitted' },
}, { timestamps: true });
application.index({ job: 1, seeker: 1 }, { unique: true });
export const Application = model('Application', application);
