/**
 * ═══════════════════════════════════════════════════════════════
 * AUTHENTICATION CONTROLLER
 * ═══════════════════════════════════════════════════════════════
 * 
 * Handles user registration and login
 * Integrates WhatsApp notifications
 * Uses JWT for authentication
 */

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import WhatsAppService from '../services/whatsappService.js';

class AuthController {
  /**
   * User Registration
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  static async register(req, res) {
    try {
      const { username, phone, password, confirmPassword } = req.body;

      // Validation
      if (!username || !phone || !password || !confirmPassword) {
        return res.status(400).json({
          success: false,
          message: 'All fields are required'
        });
      }

      // Check password match
      if (password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: 'Passwords do not match'
        });
      }

      // Normalize phone number to 94XXXXXXXXX
      let normalizedPhone;
      try {
        normalizedPhone = WhatsAppService._normalizePhone(phone);
      } catch (normErr) {
        return res.status(400).json({ success: false, message: 'Invalid phone number' });
      }

      // Check if farmer already exists by name or mobile
      const [existingUser] = await pool.query(
        'SELECT id FROM farmers WHERE name = ? OR mobile = ?',
        [username, normalizedPhone]
      );

      if (existingUser.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Username or phone number already exists'
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert user
      const [result] = await pool.query(
        'INSERT INTO farmers (name, email, mobile, password, created_at) VALUES (?, ?, ?, ?, NOW())',
        [username, email, normalizedPhone, hashedPassword]
      );

      console.log(`✅ User registered: ${username} (${normalizedPhone})`);

      // Send WhatsApp welcome message (best-effort) and capture result
      let whatsappSent = false;
      try {
        const waResult = await WhatsAppService.sendWelcomeMessage(normalizedPhone, username);
        whatsappSent = !!waResult;
        console.log(`🔔 WhatsApp welcome send result for ${normalizedPhone}:`, whatsappSent);
      } catch (whatsappError) {
        console.warn('⚠️  WhatsApp message not sent (client may not be ready):', whatsappError.message);
      }

      return res.status(201).json({
        success: true,
        message: 'User registered successfully!',
        whatsappSent,
        userId: result.insertId,
        user: {
          id: result.insertId,
          username,
          phone: normalizedPhone,
          role: 'farmer'
        }
      });

    } catch (error) {
      console.error('❌ Registration error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error during registration',
        error: error.message
      });
    }
  }

  /**
   * User Login
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  static async login(req, res) {
    try {
      const { phone, password } = req.body;

      // Validation
      if (!phone || !password) {
        return res.status(400).json({
          success: false,
          message: 'Phone and password are required'
        });
      }

      // Normalize phone for lookup
      let normalizedPhone;
      try {
        normalizedPhone = WhatsAppService._normalizePhone(phone);
      } catch (normErr) {
        return res.status(400).json({ success: false, message: 'Invalid phone number' });
      }

      // Find farmer by mobile
      const [users] = await pool.query(
        'SELECT id, name, mobile, password FROM farmers WHERE mobile = ?',
        [normalizedPhone]
      );

      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Invalid phone or password'
        });
      }

      const user = users[0];

      // Check password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid phone or password'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, phone: user.mobile, role: 'farmer' },
        process.env.JWT_SECRET || 'your-secret-key-change-in-production',
        { expiresIn: '7d' }
      );

      console.log(`✅ User logged in: ${user.username} (${user.phone})`);

      // Send WhatsApp login message (best-effort)
      try {
        await WhatsAppService.sendLoginMessage(user.phone, user.username);
      } catch (whatsappError) {
        console.warn('⚠️  WhatsApp login message not sent:', whatsappError.message);
      }

      return res.status(200).json({
        success: true,
        message: 'Login successful!',
        token,
        user: {
          id: user.id,
          username: user.username,
          phone: user.phone,
          role: user.role
        }
      });

    } catch (error) {
      console.error('❌ Login error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error during login',
        error: error.message
      });
    }
  }

  /**
   * Get current user info
   */
  static async getCurrentUser(req, res) {
    try {
      const userId = req.user.id;

      const [users] = await pool.query(
        'SELECT id, name AS username, mobile AS phone, email, created_at FROM farmers WHERE id = ?',
        [userId]
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      return res.status(200).json({
        success: true,
        user: users[0]
      });

    } catch (error) {
      console.error('❌ Get user error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }
}

export default AuthController;
