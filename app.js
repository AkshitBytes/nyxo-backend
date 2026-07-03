import express from 'express';
import cors from 'cors';
import errorHandler from './src/middlewares/errorHandler.js';

import authRoutes from './src/routes/auth.routes.js';
import deviceRoutes from './src/routes/device.routes.js';
// import projectRoutes from './src/routes/project.routes.js';
// import deployRoutes from './src/routes/deploy.routes.js';
// import logsRoutes from './src/routes/logs.routes.js';
// import statsRoutes from './src/routes/stats.routes.js';

const app = express();

// Core middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check — useful for confirming the server is alive from `nyxo status` or monitoring
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Routes
app.use('/auth', authRoutes);
app.use('/auth/device', deviceRoutes);
// app.use('/projects', projectRoutes);
// app.use('/projects', deployRoutes);   // e.g. POST /projects/:id/deploy
// app.use('/projects', logsRoutes);     // e.g. GET  /projects/:id/logs
// app.use('/projects', statsRoutes);    // e.g. GET  /projects/:id/stats

// 404 handler — must come after all routes
app.use((req, res) => {
  res.status(404).json({ error: 'not_found', message: `Route ${req.originalUrl} not found` });
});

// Centralized error handler — must be last
app.use(errorHandler);

export default app; 