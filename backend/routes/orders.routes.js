/**
 * ═══════════════════════════════════════════════════════════════
 * ORDERS ROUTES
 * ═══════════════════════════════════════════════════════════════
 * 
 * Routes for rice marketplace orders
 */

import express from 'express';
import OrderController from '../controllers/OrderController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * POST /api/orders
 * Create a new order
 * Headers: Authorization: Bearer <token>
 * Body: { items, totalAmount, deliveryAddress, estimatedDelivery }
 */
router.post('/', authMiddleware, OrderController.createOrder);

/**
 * GET /api/orders
 * Get all orders for current user
 */
router.get('/', authMiddleware, OrderController.getUserOrders);

/**
 * GET /api/orders/:id
 * Get specific order
 */
router.get('/:id', authMiddleware, OrderController.getOrderById);

/**
 * PUT /api/orders/:id
 * Update order status
 * Body: { status }
 */
router.put('/:id', authMiddleware, OrderController.updateOrder);

/**
 * DELETE /api/orders/:id
 * Cancel order
 */
router.delete('/:id', authMiddleware, OrderController.cancelOrder);

export default router;
