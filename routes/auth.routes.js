import { Router } from 'express';
import { z } from 'zod';
import { currentUser } from '../middleware/current-user.js';
import { validateBody } from '../middleware/validate.js';
import {
  createSessionToken,
  findUserById,
  saveGoogleUser,
  verifyGoogleCredential,
} from '../services/auth.service.js';
import { HttpError } from '../utils/http-error.js';

export const authRouter = Router();

const googleLoginSchema = z.object({
  credential: z.string({ error: 'Falta el token de Google' }).min(1, 'Falta el token de Google'),
});

authRouter.post('/google', validateBody(googleLoginSchema), async (req, res) => {
  const googleUser = await verifyGoogleCredential(req.body.credential);
  const user = await saveGoogleUser(googleUser);
  res.json({ token: createSessionToken(user), usuario: user });
});

authRouter.get('/me', currentUser, async (req, res) => {
  const user = await findUserById(req.userId);
  if (!user) throw new HttpError(401, 'El usuario ya no existe');
  res.json(user);
});
