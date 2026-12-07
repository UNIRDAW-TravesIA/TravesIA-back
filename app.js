import express from 'express';
import { healthRouter } from './routes/health.routes.js';
import { chatsRouter } from './routes/chats.routes.js';

export const app = express();

app.use(express.json());
app.use('/api/health', healthRouter);
app.use('/api/chats', chatsRouter);
