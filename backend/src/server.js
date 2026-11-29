import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { connectDB } from './config/db.js';

// Import route modules
import functionRoutes from './routes/functionRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import simulationRoutes from './routes/simulationRoutes.js';
import executionRoutes from './routes/executionRoutes.js';
import logRoutes from './routes/logRoutes.js';
import metricsRoutes from './routes/metricsRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import demoRoutes from './routes/demoRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

let dbStatus = { isConnected: false, type: 'in-memory' };

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'UP',
    message: 'Serverless Local Simulation REST API Engine active',
    dbType: dbStatus.type,
    timestamp: new Date().toISOString()
  });
});

// Mount REST API endpoints
app.use('/api/functions', functionRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/simulations', simulationRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/metrics', metricsRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/demo', demoRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('[API Server Error]', err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// Start Express Server
async function startServer() {
  dbStatus = await connectDB();
  app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`⚡ SERVERLESS LOCAL SIMULATOR REST API SERVER`);
    console.log(`==================================================`);
    console.log(`🚀 Running at: http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`💾 Database: ${dbStatus.type.toUpperCase()}`);
    console.log(`==================================================\n`);
  });
}

startServer();
