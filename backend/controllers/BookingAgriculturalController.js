/**
 * ═══════════════════════════════════════════════════════════════
 * BOOKING CONTROLLER
 * ═══════════════════════════════════════════════════════════════
 * 
 * Handles machinery bookings (tractors, harvesters, etc.)
 * Integrates WhatsApp confirmations
 */

import pool from '../config/db.js';
import WhatsAppService from '../services/whatsappService.js';

class BookingController {
  /**
   * Create a new booking
   * POST /api/bookings
   */
  static async createBooking(req, res) {
    try {
      const userId = req.user.id;
      const { machineType, bookingDate, duration, location, cost } = req.body;

      // Validation
      if (!machineType || !bookingDate || !duration || !location || !cost) {
        return res.status(400).json({
          success: false,
          message: 'All fields are required'
        });
      }

      // Check if farmer exists
      const [farmers] = await pool.query('SELECT mobile AS phone, name AS username FROM farmers WHERE id = ?', [userId]);
      if (farmers.length === 0) {
        return res.status(404).json({ success: false, message: 'Farmer not found' });
      }

      const user = farmers[0];

      // Insert booking
      const [result] = await pool.query(
        `INSERT INTO bookings (user_id, machine_type, booking_date, duration, location, cost, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', NOW())`,
        [userId, machineType, bookingDate, duration, location, cost]
      );

      console.log(`✅ Booking created: ID ${result.insertId}`);

      // Send WhatsApp confirmation
      try {
        await WhatsAppService.sendBookingConfirmation(user.phone, {
          bookingId: result.insertId,
          machineType,
          bookingDate,
          duration,
          location,
          cost,
          status: 'pending'
        });
      } catch (whatsappError) {
        console.warn('⚠️  WhatsApp confirmation not sent:', whatsappError.message);
      }

      return res.status(201).json({
        success: true,
        message: 'Booking created successfully!',
        bookingId: result.insertId,
        booking: {
          id: result.insertId,
          userId,
          machineType,
          bookingDate,
          duration,
          location,
          cost,
          status: 'pending'
        }
      });

    } catch (error) {
      console.error('❌ Booking creation error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Get all bookings for a user
   * GET /api/bookings
   */
  static async getUserBookings(req, res) {
    try {
      const userId = req.user.id;

      const [bookings] = await pool.query(
        `SELECT * FROM bookings WHERE user_id = ? ORDER BY booking_date DESC`,
        [userId]
      );

      return res.status(200).json({
        success: true,
        count: bookings.length,
        bookings
      });

    } catch (error) {
      console.error('❌ Error fetching bookings:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Get booking by ID
   * GET /api/bookings/:id
   */
  static async getBookingById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const [bookings] = await pool.query(
        'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      if (bookings.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      return res.status(200).json({
        success: true,
        booking: bookings[0]
      });

    } catch (error) {
      console.error('❌ Error fetching booking:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Update booking status
   * PUT /api/bookings/:id
   */
  static async updateBooking(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { status } = req.body;

      // Validate status
      const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status'
        });
      }

      // Check if booking exists and belongs to user
      const [bookings] = await pool.query(
        'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      if (bookings.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      // Update booking
      await pool.query(
        'UPDATE bookings SET status = ?, updated_at = NOW() WHERE id = ?',
        [status, id]
      );

      return res.status(200).json({
        success: true,
        message: 'Booking updated successfully',
        booking: { id, status }
      });

    } catch (error) {
      console.error('❌ Error updating booking:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Cancel booking
   * DELETE /api/bookings/:id
   */
  static async cancelBooking(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      // Check if booking exists
      const [bookings] = await pool.query(
        'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      if (bookings.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      // Update status to cancelled
      await pool.query(
        'UPDATE bookings SET status = "cancelled", updated_at = NOW() WHERE id = ?',
        [id]
      );

      return res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully'
      });

    } catch (error) {
      console.error('❌ Error cancelling booking:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }
}

export default BookingController;
