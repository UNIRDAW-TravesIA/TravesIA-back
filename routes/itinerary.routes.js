import { Router } from 'express';
import { findLatestItinerary } from '../services/conversation.service.js';
import { HttpError } from '../utils/http-error.js';

export const itineraryRouter = Router();

itineraryRouter.get('/', async (req, res) => {
  const itinerary = await findLatestItinerary(req.chat.id);
  if (!itinerary) throw new HttpError(404, 'El chat todavía no tiene itinerario');
  res.json(itinerary);
});
