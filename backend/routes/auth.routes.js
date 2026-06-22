/**
 * ═══════════════════════════════════════════════════════════════
 * AUTHENTICATION ROUTES
 * ═══════════════════════════════════════════════════════════════
 * 
 * Routes for user registration, login, and profile
 */

import express from 'express';
import AuthController from '../controllers/AuthController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * POST /api/auth/register
 * Register a new user
 * Body: { username, phone, password, confirmPassword }
 */
router.post('/register', AuthController.register);

/**
 * POST /api/auth/login
 * Login user
 * Body: { phone, password }
 */
router.post('/login', AuthController.login);

/**
 * GET /api/auth/profile
 * Get current user profile
 * Headers: Authorization: Bearer <token>
 */
router.get('/profile', authMiddleware, AuthController.getCurrentUser);

export default router;
