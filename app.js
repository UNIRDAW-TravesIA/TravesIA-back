import express from 'express';
import { cors } from './middleware/cors.js';
import { currentUser } from './middleware/current-user.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { authRouter } from './routes/auth.routes.js';
import { chatsRouter } from './routes/chats.routes.js';
import { healthRouter } from './routes/health.routes.js';
import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const swaggerOptions = {
  swaggerDefinition: {
    openapi: '3.0.0',
    info: {
      title: 'TravesIA API',
      version: '1.0.0',
        description: 'API documentation for TravesIA',
      servers: [
        {
          url: 'http://localhost:3000',
        },
      ]
    },
    },
    basePath: '/',
  apis: ['./routes/*.js'],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);

export const app = express();

app.use(cors);
app.use(express.json());
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/chats', currentUser, chatsRouter);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));
app.use(notFound);

app.use(errorHandler);
