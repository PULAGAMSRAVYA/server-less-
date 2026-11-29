import express from 'express';
import { getFunctions, createFunction, deleteFunction } from '../controllers/functionController.js';

const router = express.Router();

router.get('/', getFunctions);
router.post('/', createFunction);
router.delete('/:id', deleteFunction);

export default router;
