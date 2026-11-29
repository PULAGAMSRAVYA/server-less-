import express from 'express';
import { seedDemo, clearAll } from '../controllers/demoController.js';

const router = express.Router();

router.post('/seed', seedDemo);
router.post('/clear', clearAll);

export default router;
