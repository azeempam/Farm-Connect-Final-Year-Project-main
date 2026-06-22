/**
 * ═══════════════════════════════════════════════════════════════
 * DATABASE SETUP SCRIPT
 * ═══════════════════════════════════════════════════════════════
 * 
 * Creates all required database tables for FarmConnect
 * Run this script to set up the database: node setup-database.js
 */

import pool from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const setupDatabase = async () => {
  try {
    console.log('🔄 Setting up database...\n');

    // Farmers table
    console.log('📝 Creating farmers table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS farmers (
        id INT PRIMARY KEY AUTO_INCREMENT,
        farmer_id VARCHAR(30) UNIQUE DEFAULT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        mobile VARCHAR(20) DEFAULT NULL,
        nic VARCHAR(20) DEFAULT NULL,
        address TEXT DEFAULT NULL,
        land_number VARCHAR(50) DEFAULT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Farmers table created\n');

    // Bookings table (Agricultural machinery)
    console.log('📝 Creating bookings table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        machine_type VARCHAR(100) NOT NULL,
        booking_date DATE NOT NULL,
        duration INT NOT NULL COMMENT 'Hours',
        location VARCHAR(255) NOT NULL,
        cost DECIMAL(10, 2) NOT NULL,
        status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES farmers(id)
      )
    `);
    console.log('✅ Bookings table created\n');

    // Selling requests table
    console.log('📝 Creating selling_requests table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS selling_requests (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        paddy_type VARCHAR(100) NOT NULL,
        quantity DECIMAL(10, 2) NOT NULL COMMENT 'kg',
        expected_price DECIMAL(10, 2) NOT NULL,
        description TEXT,
        status ENUM('pending', 'matched', 'sold', 'cancelled') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES farmers(id)
      )
    `);
    console.log('✅ Selling requests table created\n');

    // Orders table (Marketplace)
    console.log('📝 Creating orders table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        items VARCHAR(500) NOT NULL,
        total_amount DECIMAL(10, 2) NOT NULL,
        delivery_address VARCHAR(255) NOT NULL,
        estimated_delivery VARCHAR(100),
        status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES farmers(id)
      )
    `);
    console.log('✅ Orders table created\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ DATABASE SETUP COMPLETE!');
    console.log('═══════════════════════════════════════════════════════\n');
    console.log('📊 Tables created:');
    console.log('  • farmers');
    console.log('  • bookings');
    console.log('  • selling_requests');
    console.log('  • orders\n');
    console.log('🚀 You can now start the server!');
    console.log('   npm start\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  }
};

setupDatabase();
