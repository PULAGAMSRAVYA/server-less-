import express from 'express';
import { runSimulationJob } from '../controllers/simulationController.js';

const router = express.Router();

router.post('/', runSimulationJob);

export default router;
