import mongoose from 'mongoose';
const { Schema, model } = mongoose;
export const User = model('User', new Schema({
  name: { type: String, required: true }, email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, isAdmin: { type: Boolean, default: false } }, { timestamps: true }));
export const Product = model('Product', new Schema({
  name: { type: String, required: true }, description: String, price: { type: Number, required: true },
  category: String, image: String, stock: { type: Number, default: 0 } }, { timestamps: true }));
export const Order = model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ product: { type: Schema.Types.ObjectId, ref: 'Product' }, name: String, price: Number, qty: Number }],
  address: String, total: Number, status: { type: String, default: 'paid' } }, { timestamps: true }));
