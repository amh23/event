import express from 'express';
import { getEventMetrics } from '../controllers/DashboardController';
import { protect } from '../utils/authMiddleware';
import { isEventAdmin } from '../utils/rbacMiddleware';

const router = express.Router();

/**
 * @swagger
 * /api/dashboard/metrics/{eventId}:
 *   get:
 *     summary: Get live metrics for an event
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Live metrics
 *       403:
 *         description: Unauthorized
 */
router.get('/metrics/:eventId', protect, isEventAdmin, getEventMetrics);

export default router;
