import { Router } from 'express';
import { z } from 'zod';
import { MAX_MESSAGE_LENGTH } from '../constants/messages.js';
import { validateBody } from '../middleware/validate.js';
import { listMessages, processUserMessage } from '../services/conversation.service.js';

export const messagesRouter = Router();

const createMessageSchema = z.object({
  contenido: z
    .string({ error: 'El mensaje es obligatorio' })
    .trim()
    .min(1, 'El mensaje no puede estar vacío')
    .max(MAX_MESSAGE_LENGTH, `El mensaje no puede superar los ${MAX_MESSAGE_LENGTH} caracteres`),
});

/**
 * @swagger
 * /chats/{chatId}/mensajes:
 *   get:
 *     summary: Get messages for a chat by chat ID
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response with chat messages
 *   post:
 *     summary: Create a new message for a chat
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               contenido:
 *                 type: string
 *             required:
 *               - contenido
 */
messagesRouter.get('/', async (req, res) => {
  res.json(await listMessages(req.chat.id));
});

/**
 * @swagger
 * /chats/{chatId}/mensajes:
 *   post:
 *     summary: Create a new message for a chat
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               contenido:
 *                 type: string
 *             required:
 *               - contenido
 */
messagesRouter.post('/', validateBody(createMessageSchema), async (req, res) => {
  res.status(201).json(await processUserMessage(req.chat, req.body.contenido));
});
