import { Router } from 'express';
import { findLatestItinerary } from '../services/conversation.service.js';
import { HttpError } from '../utils/http-error.js';

export const itineraryRouter = Router();

/**
 * @swagger
 * /chats/{chatId}/itinerario:
 *   get:
 *     summary: Get chat itinerary by chat ID
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response with chat itinerary
 */
itineraryRouter.get('/', async (req, res) => {
  const itinerary = await findLatestItinerary(req.chat.id);
  if (!itinerary) throw new HttpError(404, 'El chat todavía no tiene itinerario');
  res.json(itinerary);
});
