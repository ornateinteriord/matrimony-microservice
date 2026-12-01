/**
 * Script: seedAdmin.js
 * Description: Creates the `admin_tbl` collection (if needed) and inserts/updates
 * the admin user (`admin@gmail.com`) with role `Admin`.
 *
 * Usage:
 *   node scripts/seedAdmin.js
 */

const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const AdminModel = require('../models/Admin');

async function seedAdmin() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('Error: MONGODB_URI not found in environment variables.');
    process.exit(1);
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@gmail.com').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '123456';

  console.log('Connecting to MongoDB...');
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');

  // Ensure the admin_tbl collection exists
  const db = mongoose.connection.db;
  const existingCols = await db.listCollections({ name: 'admin_tbl' }).toArray();
  if (existingCols.length === 0) {
    await db.createCollection('admin_tbl');
    console.log('Created collection "admin_tbl".');
  }

  let existingAdmin = await AdminModel.findOne({
    $or: [{ email }, { username: email }, { email_id: email }],
  });

  if (existingAdmin) {
    existingAdmin.username = email;
    existingAdmin.email = email;
    existingAdmin.email_id = email;
    existingAdmin.password = password;
    existingAdmin.user_role = 'Admin';
    existingAdmin.role = 'Admin';
    existingAdmin.status = 'active';
    if (!existingAdmin.admin_id) existingAdmin.admin_id = 1;
    if (!existingAdmin.ref_no) existingAdmin.ref_no = 'ADM001';
    await existingAdmin.save();
    console.log(`Updated existing admin record in admin_tbl: ${email} (role: ${existingAdmin.user_role})`);
  } else {
    const lastAdmin = await AdminModel.findOne({ admin_id: { $type: 'number' } })
      .sort({ admin_id: -1 })
      .lean();
    const nextAdminId = lastAdmin && Number.isFinite(lastAdmin.admin_id) ? lastAdmin.admin_id + 1 : 1;
    const refNo = `ADM${String(nextAdminId).padStart(3, '0')}`;

    const newAdmin = new AdminModel({
      admin_id: nextAdminId,
      ref_no: refNo,
      username: email,
      email,
      email_id: email,
      password,
      user_role: 'Admin',
      role: 'Admin',
      first_name: 'Admin',
      last_name: '',
      full_name: 'Admin',
      status: 'active',
    });

    await newAdmin.save();
    console.log(`Inserted admin record into admin_tbl: ${email} (admin_id: ${nextAdminId}, ref_no: ${refNo}, user_role: Admin)`);
  }

  await mongoose.disconnect();
  console.log('Disconnected from MongoDB.');
}

seedAdmin().catch((err) => {
  console.error('Fatal error seeding admin:', err);
  process.exit(1);
});
