import mongoose from 'mongoose';
import { connect } from './db.js';
import { Product } from './models.js';

const products = [
  { name: 'Rose No. 8 Eau de Parfum', category: 'Perfumes', price: 78, stock: 12, description: 'A soft rose perfume with warm notes.' },
  { name: 'Santal & Amber Eau de Parfum', category: 'Perfumes', price: 92, stock: 10, description: 'Smooth sandalwood warmed by amber.' },
  { name: 'Citrus Bloom Eau de Toilette', category: 'Perfumes', price: 64, stock: 16, description: 'Bright citrus, white flowers, and clean musk.' },
  { name: 'Midnight Vanilla Eau de Parfum', category: 'Perfumes', price: 86, stock: 9, description: 'A rich vanilla fragrance with warm spice.' },
  { name: 'Jardin Neroli Eau de Parfum', category: 'Perfumes', price: 74, stock: 14, description: 'Fresh neroli and green leaves for a luminous scent.' },
  { name: 'Silk Finish Lipstick', category: 'Cosmetics', price: 28, stock: 20, description: 'Creamy, long-wearing color with a satin finish.' },
  { name: 'Luminous Skin Tint', category: 'Cosmetics', price: 36, stock: 18, description: 'Light coverage for an effortless natural glow.' },
  { name: 'Velvet Eye Palette', category: 'Cosmetics', price: 42, stock: 15, description: 'Five buildable shades in matte and shimmer finishes.' },
  { name: 'Rose Glow Blush', category: 'Cosmetics', price: 30, stock: 22, description: 'A fresh rose color that melts into the skin.' },
  { name: 'Everyday Brow Pencil', category: 'Cosmetics', price: 24, stock: 25, description: 'Precise brow definition with a natural finish.' },
  { name: 'Pearl Drop Earrings', category: 'Accessories', price: 48, stock: 13, description: 'Elegant pearl-inspired drops for everyday wear.' },
  { name: 'Silk Twill Hair Scarf', category: 'Accessories', price: 32, stock: 17, description: 'A soft printed scarf for hair or neck styling.' },
  { name: 'Minimal Gold Bracelet', category: 'Accessories', price: 56, stock: 11, description: 'A slim polished bracelet with a secure clasp.' },
  { name: 'Leather Card Holder', category: 'Accessories', price: 38, stock: 19, description: 'Compact card holder with clean stitching.' },
  { name: 'Tortoise Sunglasses', category: 'Accessories', price: 68, stock: 8, description: 'Classic tortoise frames with UV protection.' },
  { name: 'Classic Vanilla Cake Recipe Kit', category: 'Recipe Kits', price: 24, stock: 30, description: 'A recipe card, vanilla extract, and baking essentials for a classic cake.' },
  { name: 'Artisan Pasta Night Recipe Kit', category: 'Recipe Kits', price: 32, stock: 20, description: 'A pasta recipe with curated herbs and sauce ingredients.' },
  { name: 'Mediterranean Dinner Recipe Kit', category: 'Recipe Kits', price: 38, stock: 18, description: 'Recipes and curated ingredients for a Mediterranean meal.' },
  { name: 'Chocolate Dessert Recipe Kit', category: 'Recipe Kits', price: 26, stock: 24, description: 'Recipe cards and chocolate ingredients for homemade desserts.' },
];

if (!process.env.MONGODB_URI) {
  throw new Error('Set MONGODB_URI in .env before seeding products.');
}

try {
  await connect();
  let added = 0;

  for (const product of products) {
    const result = await Product.updateOne(
      { name: product.name, category: product.category },
      { $setOnInsert: product },
      { upsert: true, runValidators: true },
    );
    added += result.upsertedCount;
  }

  console.log(`Product seed complete: ${added} added, ${products.length - added} already present.`);
} finally {
  await mongoose.disconnect();
}
