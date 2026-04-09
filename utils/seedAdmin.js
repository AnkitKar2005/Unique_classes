/**
 * Run once to create the admin account:
 *   node utils/seedAdmin.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (existing) {
      console.log('ℹ️  Admin already exists:', existing.email);
      process.exit(0);
    }

    const admin = await User.create({
      name:     process.env.ADMIN_NAME     || 'Sukanti Kar',
      email:    process.env.ADMIN_EMAIL    || 'admin@uniquesanskrit.in',
      password: process.env.ADMIN_PASSWORD || 'Admin@1234',
      role:     'admin',
    });

    console.log('🎉 Admin created successfully!');
    console.log('   Email   :', admin.email);
    console.log('   Password: (from .env ADMIN_PASSWORD)');
    console.log('\n⚠️  Change the admin password after first login!\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
