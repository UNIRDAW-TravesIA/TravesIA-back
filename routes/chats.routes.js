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

/**
 * @swagger
 * /chats:
 *   get:
 *     summary: List user chats
 *     responses:
 *       200:
 *         description: Successful response with user chats
 *   post:
 *     summary: Create a new chat
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *               destino:
 *                 type: string
 *               fecha_inicio:
 *                 type: string
 *                 format: date
 *               num_dias:
 *                 type: integer
 *               presupuesto:
 *                 type: string
 *               ritmo:
 *                 type: string
 *     responses:
 *       201:
 *         description: Chat created successfully
 */

chatsRouter.get('/', async (req, res) => {
  res.json(await listUserChats(req.userId));
});


/**
 * @swagger
 * /chats:
 *   post:
 *     summary: Create a new chat
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateChat'
 *     responses:
 *       201:
 *         description: Chat created successfully
 */
/**
 * @swagger
 * components:
 *   schemas:
 *     CreateChat:
 *       type: object
 *       properties:
 *         titulo:
 *           type: string
 *         destino:
 *           type: string
 *         fecha_inicio:
 *           type: string
 *           format: date
 *         num_dias:
 *           type: integer
 *         presupuesto:
 *           type: string
 *         ritmo:
 *           type: string
 *       required:
 *         - destino
 *         - fecha_inicio
 *         - num_dias
 *         - presupuesto
 *         - ritmo
 */
chatsRouter.post('/', validateBody(createChatSchema), async (req, res) => {
  res.status(201).json(await createChat(req.userId, req.body));
});

/**
 * @swagger
 * /chats/{chatId}:
 *   get:
 *     summary: Get chat by ID
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response with chat data
 */
chatsRouter.use('/:chatId/mensajes', loadChat, messagesRouter);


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
chatsRouter.use('/:chatId/itinerario', loadChat, itineraryRouter);
