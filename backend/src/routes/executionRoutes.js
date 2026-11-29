import express from 'express';
import { getExecutions, createExecution, runLocalExecution } from '../controllers/executionController.js';

const router = express.Router();

router.get('/', getExecutions);
router.post('/', createExecution);
router.post('/run', runLocalExecution);

export default router;
