/**
 * ═══════════════════════════════════════════════════════════════
 * ORDERS CONTROLLER
 * ═══════════════════════════════════════════════════════════════
 * 
 * Handles rice marketplace orders
 * Integrates WhatsApp confirmations
 */

import pool from '../config/db.js';
import WhatsAppService from '../services/whatsappService.js';

class OrderController {
  /**
   * Create a new order
   * POST /api/orders
   */
  static async createOrder(req, res) {
    try {
      const userId = req.user.id;
      const { items, totalAmount, deliveryAddress, estimatedDelivery } = req.body;

      // Validation
      if (!items || !totalAmount || !deliveryAddress) {
        return res.status(400).json({
          success: false,
          message: 'Items, total amount, and delivery address are required'
        });
      }

      // Get farmer info
      const [farmers] = await pool.query('SELECT mobile AS phone, name AS username FROM farmers WHERE id = ?', [userId]);
      if (farmers.length === 0) {
        return res.status(404).json({ success: false, message: 'Farmer not found' });
      }

      const user = farmers[0];

      // Insert order
      const [result] = await pool.query(
        `INSERT INTO orders (user_id, items, total_amount, delivery_address, estimated_delivery, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'pending', NOW())`,
        [userId, items, totalAmount, deliveryAddress, estimatedDelivery || null]
      );

      console.log(`✅ Order created: ID ${result.insertId}`);

      // Send WhatsApp confirmation
      try {
        await WhatsAppService.sendOrderConfirmation(user.phone, {
          orderId: result.insertId,
          items,
          total: totalAmount,
          deliveryAddress,
          estimatedDelivery: estimatedDelivery || '3-5 business days',
          status: 'pending'
        });
      } catch (whatsappError) {
        console.warn('⚠️  WhatsApp confirmation not sent:', whatsappError.message);
      }

      return res.status(201).json({
        success: true,
        message: 'Order placed successfully!',
        orderId: result.insertId,
        order: {
          id: result.insertId,
          userId,
          items,
          totalAmount,
          deliveryAddress,
          estimatedDelivery,
          status: 'pending'
        }
      });

    } catch (error) {
      console.error('❌ Order creation error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Get all orders for a user
   * GET /api/orders
   */
  static async getUserOrders(req, res) {
    try {
      const userId = req.user.id;

      const [orders] = await pool.query(
        'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
        [userId]
      );

      return res.status(200).json({
        success: true,
        count: orders.length,
        orders
      });

    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Get order by ID
   * GET /api/orders/:id
   */
  static async getOrderById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const [orders] = await pool.query(
        'SELECT * FROM orders WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      if (orders.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      return res.status(200).json({
        success: true,
        order: orders[0]
      });

    } catch (error) {
      console.error('❌ Error fetching order:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Update order status
   * PUT /api/orders/:id
   */
  static async updateOrder(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { status } = req.body;

      // Validate status
      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status'
        });
      }

      // Check if order exists
      const [orders] = await pool.query(
        'SELECT * FROM orders WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      if (orders.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      // Update order
      await pool.query(
        'UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?',
        [status, id]
      );

      return res.status(200).json({
        success: true,
        message: 'Order updated successfully',
        order: { id, status }
      });

    } catch (error) {
      console.error('❌ Error updating order:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  /**
   * Cancel order
   * DELETE /api/orders/:id
   */
  static async cancelOrder(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      // Check if order exists
      const [orders] = await pool.query(
        'SELECT * FROM orders WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      if (orders.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      // Update status to cancelled
      await pool.query(
        'UPDATE orders SET status = "cancelled", updated_at = NOW() WHERE id = ?',
        [id]
      );

      return res.status(200).json({
        success: true,
        message: 'Order cancelled successfully'
      });

    } catch (error) {
      console.error('❌ Error cancelling order:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }
}

export default OrderController;
