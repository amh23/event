import express from 'express';
import { createEvent, getMyEvents, getEventByCode, addCoHost } from '../controllers/EventController';
import { protect } from '../utils/authMiddleware';
import { isEventAdmin } from '../utils/rbacMiddleware';

const router = express.Router();

/**
 * @swagger
 * /api/events:
 *   post:
 *     summary: Create a new event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Event created successfully
 */
router.post('/', protect, createEvent);

/**
 * @swagger
 * /api/events/my:
 *   get:
 *     summary: Get events where user is host or co-host
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of events
 */
router.get('/my', protect, getMyEvents);

/**
 * @swagger
 * /api/events/join/{code}:
 *   get:
 *     summary: Get event details by join code
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event details
 *       404:
 *         description: Event not found
 */
router.get('/join/:code', getEventByCode);

/**
 * @swagger
 * /api/events/co-host:
 *   post:
 *     summary: Add a co-host to an event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - eventId
 *               - userId
 *     responses:
 *       200:
 *         description: Co-host added
 */
router.post('/co-host', protect, isEventAdmin, addCoHost);

export default router;
