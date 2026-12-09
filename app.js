import express from 'express';
import { cors } from './middleware/cors.js';
import { currentUser } from './middleware/current-user.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { authRouter } from './routes/auth.routes.js';
import { chatsRouter } from './routes/chats.routes.js';
import { healthRouter } from './routes/health.routes.js';

export const app = express();

app.use(cors);
app.use(express.json());
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/chats', currentUser, chatsRouter);
app.use(notFound);
app.use(errorHandler);
