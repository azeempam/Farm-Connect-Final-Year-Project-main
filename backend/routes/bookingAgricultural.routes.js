/**
 * ═══════════════════════════════════════════════════════════════
 * BOOKING ROUTES
 * ═══════════════════════════════════════════════════════════════
 * 
 * Routes for machinery bookings (tractors, harvesters)
 */

import express from 'express';
import BookingController from '../controllers/BookingAgriculturalController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * POST /api/bookings
 * Create a new booking
 * Headers: Authorization: Bearer <token>
 * Body: { machineType, bookingDate, duration, location, cost }
 */
router.post('/', authMiddleware, BookingController.createBooking);

/**
 * GET /api/bookings
 * Get all bookings for current user
 */
router.get('/', authMiddleware, BookingController.getUserBookings);

/**
 * GET /api/bookings/:id
 * Get specific booking
 */
router.get('/:id', authMiddleware, BookingController.getBookingById);

/**
 * PUT /api/bookings/:id
 * Update booking status
 * Body: { status }
 */
router.put('/:id', authMiddleware, BookingController.updateBooking);

/**
 * DELETE /api/bookings/:id
 * Cancel booking
 */
router.delete('/:id', authMiddleware, BookingController.cancelBooking);

export default router;
