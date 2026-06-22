/**
 * ═══════════════════════════════════════════════════════════════
 * SELLING CONTROLLER
 * ═══════════════════════════════════════════════════════════════
 * 
 * Handles paddy selling requests
 * Integrates WhatsApp confirmations
 */

import pool from '../config/db.js';
import WhatsAppService from '../services/whatsappService.js';

class SellingController {
  /**
   * Create a selling request
   * POST /api/selling
   */
  static async createSellingRequest(req, res) {
    try {
      const userId = req.user.id;
      const { paddyType, quantity, expectedPrice, description } = req.body;

      // Validation
      if (!paddyType || !quantity || !expectedPrice) {
        return res.status(400).json({
          success: false,
          message: 'Paddy type, quantity, and expected price are required'
        });
      }

      // Get farmer info
      const [farmers] = await pool.query('SELECT mobile AS phone, name AS username FROM farmers WHERE id = ?', [userId]);
      if (farmers.length === 0) {
        return res.status(404).json({ success: false, message: 'Farmer not found' });
      }

      const user = farmers[0];

      // Insert selling request
      const [result] = await pool.query(
        `INSERT INTO selling_requests (user_id, paddy_type, quantity, expected_price, description, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'pending', NOW())`,
        [userId, paddyType, quantity, expectedPrice, description || null]
      );

      console.log(`✅ Selling request created: ID ${result.insertId}`);

      // Send WhatsApp confirmation
      try {
        await WhatsAppService.sendSellingConfirmation(user.phone, {
          requestId: result.insertId,
          paddyType,
          quantity,
          expectedPrice,
          status: 'pending'
        });
      } catch (whatsappError) {
        console.warn('⚠️  WhatsApp confirmation not sent:', whatsappError.message);
      }

      return res.status(201).json({
        success: true,
        message: 'Selling request submitted successfully!',
        requestId: result.insertId,
        request: {
          id: result.insertId,
          userId,
          paddyType,
          quantity,
          expectedPrice,
          description,
          status: 'pending'
        }
      });

    } catch (error) {
      console.error('❌ Selling request error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Get all selling requests for a user
   * GET /api/selling
   */
  static async getUserSellingRequests(req, res) {
    try {
      const userId = req.user.id;

      const [requests] = await pool.query(
        'SELECT * FROM selling_requests WHERE user_id = ? ORDER BY created_at DESC',
        [userId]
      );

      return res.status(200).json({
        success: true,
        count: requests.length,
        requests
      });

    } catch (error) {
      console.error('❌ Error fetching selling requests:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Get selling request by ID
   * GET /api/selling/:id
   */
  static async getSellingRequestById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const [requests] = await pool.query(
        'SELECT * FROM selling_requests WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      if (requests.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Selling request not found'
        });
      }

      return res.status(200).json({
        success: true,
        request: requests[0]
      });

    } catch (error) {
      console.error('❌ Error fetching selling request:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Update selling request status
   * PUT /api/selling/:id
   */
  static async updateSellingRequest(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { status } = req.body;

      // Validate status
      const validStatuses = ['pending', 'matched', 'sold', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status'
        });
      }

      // Check if request exists
      const [requests] = await pool.query(
        'SELECT * FROM selling_requests WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      if (requests.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Selling request not found'
        });
      }

      // Update request
      await pool.query(
        'UPDATE selling_requests SET status = ?, updated_at = NOW() WHERE id = ?',
        [status, id]
      );

      return res.status(200).json({
        success: true,
        message: 'Selling request updated successfully',
        request: { id, status }
      });

    } catch (error) {
      console.error('❌ Error updating selling request:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Cancel selling request
   * DELETE /api/selling/:id
   */
  static async cancelSellingRequest(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      // Check if request exists
      const [requests] = await pool.query(
        'SELECT * FROM selling_requests WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      if (requests.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Selling request not found'
        });
      }

      // Update status to cancelled
      await pool.query(
        'UPDATE selling_requests SET status = "cancelled", updated_at = NOW() WHERE id = ?',
        [id]
      );

      return res.status(200).json({
        success: true,
        message: 'Selling request cancelled successfully'
      });

    } catch (error) {
      console.error('❌ Error cancelling selling request:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }
}

export default SellingController;
