import { z } from 'zod';
import { findUserChat } from '../services/chats.service.js';
import { HttpError } from '../utils/http-error.js';

export async function loadChat(req, _res, next) {
  if (!z.guid().safeParse(req.params.chatId).success) {
    throw new HttpError(400, 'El identificador del chat no es válido');
  }

  const chat = await findUserChat(req.params.chatId, req.userId);
  if (!chat) throw new HttpError(404, 'Chat no encontrado');

  req.chat = chat;
  next();
}
