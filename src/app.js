import express from 'express';

import { errorHandler } from './middleware/error-handler.js';
import hotelRoutes from './routes/hotel-routes.js';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/hotels', hotelRoutes);

app.use(errorHandler);

export default app;
