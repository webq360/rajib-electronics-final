/**
 * MongoDB Local Database Setup Script
 * এই স্ক্রিপ্ট local MongoDB database initialize করে
 * 
 * Usage: node scripts/setup-mongodb.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rajib-electronics';
const MONGODB_DB = process.env.MONGODB_DB || 'rajib-electronics';

async function setupDatabase() {
  try {
    console.log('🔄 MongoDB Database Setup শুরু হচ্ছে...\n');
    console.log(`📍 Connection URI: ${MONGODB_URI}`);
    console.log(`📁 Database Name: ${MONGODB_DB}\n`);

    // MongoDB সংযোগ করি
    await mongoose.connect(MONGODB_URI, {
      dbName: MONGODB_DB,
      serverSelectionTimeoutMS: 20000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
    });

    console.log('✅ MongoDB Connected Successfully!\n');

    // Database তথ্য দেখাই
    const db = mongoose.connection;
    
    try {
      const adminDb = db.getClient().db('admin');
      const serverStatus = await adminDb.admin().serverStatus();
      console.log('📊 Server Status:');
      console.log(`   - MongoDB Version: ${serverStatus.version}`);
      console.log(`   - Uptime: ${serverStatus.uptime}s`);
      console.log(`   - Current Connections: ${serverStatus.connections.current}`);
      console.log();
    } catch (err) {
      console.log('⚠️  Server status not available\n');
    }

    // Database list দেখাই
    try {
      const adminDb = db.getClient().db('admin');
      const databases = await adminDb.admin().listDatabases();
      console.log('📚 Available Databases:');
      databases.databases.forEach(dbInfo => {
        console.log(`   - ${dbInfo.name} (${(dbInfo.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
      });
      console.log();
    } catch (err) {
      console.log('⚠️  Could not list databases\n');
    }

    // Current database collections দেখাই
    try {
      const collections = await db.db(MONGODB_DB).listCollections().toArray();
      if (collections && collections.length > 0) {
        console.log(`📋 Collections in "${MONGODB_DB}":`);
        for (const collection of collections) {
          const col = db.db(MONGODB_DB).collection(collection.name);
          const count = await col.countDocuments();
          console.log(`   - ${collection.name} (${count} documents)`);
        }
      } else {
        console.log(`✨ "${MONGODB_DB}" database is empty (collections will be created on first use)`);
      }
    } catch (err) {
      console.log(`⚠️  Could not list collections: ${err.message}\n`);
    }

    console.log('\n✅ Setup Complete!\n');
    console.log('🚀 পরবর্তী ধাপ:');
    console.log('   1. Backend শুরু করুন: npm run dev (backend folder থেকে)');
    console.log('   2. Admin Panel চালান: npm run dev (admin folder থেকে)');
    console.log('   3. Customer Portal চালান: npm run dev (customer folder থেকে)');
    console.log('\n💡 MongoDB দেখতে MongoDB Compass ব্যবহার করুন:');
    console.log('   - URL: mongodb://localhost:27017');
    console.log('   - Database: rajib-electronics\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Setup Failed:', error.message);
    console.log('\n🔧 সমস্যা সমাধান:');
    console.log('1. MongoDB Service চলছে কিনা চেক করুন:');
    console.log('   Get-Service MongoDB (PowerShell)');
    console.log('2. MongoDB Port 27017 এ listen করছে কিনা চেক করুন:');
    console.log('3. .env ফাইলে MONGODB_URI সঠিক আছে কিনা চেক করুন');
    console.log('4. MongoDB Compass ব্যবহার করে manually সংযোগ করুন');
    process.exit(1);
  }
}

setupDatabase();
