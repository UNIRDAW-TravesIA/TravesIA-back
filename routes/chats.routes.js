import { Router } from 'express';
import { z } from 'zod';
import { BUDGET_LEVELS, MAX_TRIP_DAYS, TRIP_PACES } from '../constants/trip.js';
import { loadChat } from '../middleware/load-chat.js';
import { validateBody } from '../middleware/validate.js';
import { createChat, listUserChats } from '../services/chats.service.js';
import { itineraryRouter } from './itinerary.routes.js';
import { messagesRouter } from './messages.routes.js';

export const chatsRouter = Router();

const createChatSchema = z.object({
  titulo: z.string().trim().min(1).optional(),
  destino: z
    .string({ error: 'El destino es obligatorio' })
    .trim()
    .min(2, 'El destino debe tener al menos 2 caracteres'),
  fecha_inicio: z.iso.date({ error: 'La fecha de inicio debe tener el formato AAAA-MM-DD' }),
  num_dias: z.coerce
    .number({ error: 'El número de días no es válido' })
    .int('El número de días debe ser entero')
    .positive('Debe ser al menos 1 día')
    .max(MAX_TRIP_DAYS, `El viaje no puede superar los ${MAX_TRIP_DAYS} días`),
  presupuesto: z.enum(BUDGET_LEVELS, {
    error: `El presupuesto debe ser: ${BUDGET_LEVELS.join(', ')}`,
  }),
  ritmo: z.enum(TRIP_PACES, {
    error: `El ritmo debe ser: ${TRIP_PACES.join(', ')}`,
  }),
});

chatsRouter.get('/', async (req, res) => {
  res.json(await listUserChats(req.userId));
});

chatsRouter.post('/', validateBody(createChatSchema), async (req, res) => {
  res.status(201).json(await createChat(req.userId, req.body));
});

chatsRouter.use('/:chatId/mensajes', loadChat, messagesRouter);
chatsRouter.use('/:chatId/itinerario', loadChat, itineraryRouter);
