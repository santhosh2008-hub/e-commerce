import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Product, Order } from './models/index.js';
await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.deleteMany(), Product.deleteMany(), Order.deleteMany()]);
await User.create({ name: 'Admin', email: 'admin@shop.com', password: await bcrypt.hash('admin123', 10), isAdmin: true });
const img = (n) => `https://picsum.photos/seed/${n}/600/600`;
await Product.insertMany([
  ['Stoneware Mug', 'Hand-glazed, 350 ml.', 18, 'Kitchen', 'mug', 40],
  ['Linen Throw', 'Stonewashed linen, 130x170 cm.', 64, 'Living', 'linen', 15],
  ['Oak Serving Board', 'Oiled white oak.', 42, 'Kitchen', 'board', 25],
  ['Brass Desk Lamp', 'Warm dimmable LED.', 89, 'Living', 'lamp', 10],
  ['Ceramic Planter', 'Drainage hole included.', 29, 'Garden', 'planter', 30],
  ['Wool Cushion', 'Undyed Merino wool.', 38, 'Living', 'cushion', 20],
].map(([name, description, price, category, s, stock]) => ({ name, description, price, category, image: img(s), stock })));
console.log('Seeded. Admin: admin@shop.com / admin123'); process.exit();
