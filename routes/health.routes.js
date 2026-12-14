import { Router } from 'express';

export const healthRouter = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check
 *     security: []
 *     responses:
 *       200:
 *         description: Service is healthy
 */
healthRouter.get('/', (_req, res) => {
  res.json({ status: 'ok' });
});
