import express from 'express';
import { askQuestion, getQuestions, voteQuestion } from '../controllers/QAController';
import { optionalProtect } from '../utils/optionalProtect';

const router = express.Router();

/**
 * @swagger
 * /api/qa/ask:
 *   post:
 *     summary: Ask a question
 *     tags: [Q&A]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - eventId
 *               - content
 *             properties:
 *               eventId:
 *                 type: string
 *               content:
 *                 type: string
 *               isAnonymous:
 *                 type: boolean
 *               userName:
 *                 type: string
 *     responses:
 *       201:
 *         description: Question asked
 */
router.post('/ask', optionalProtect, askQuestion);

/**
 * @swagger
 * /api/qa/event/{eventId}:
 *   get:
 *     summary: Get all questions for an event
 *     tags: [Q&A]
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of questions
 */
router.get('/event/:eventId', getQuestions);

/**
 * @swagger
 * /api/qa/vote:
 *   post:
 *     summary: Vote on a question
 *     tags: [Q&A]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - questionId
 *               - voteType
 *             properties:
 *               questionId:
 *                 type: string
 *               voteType:
 *                 type: string
 *                 enum: [up, down]
 *               participantId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vote recorded
 */
router.post('/vote', optionalProtect, voteQuestion);

export default router;
