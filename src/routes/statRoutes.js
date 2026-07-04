import express from 'express';
import { getAndIncrementVisitors } from '../controllers/statController.js';

const router = express.Router();

router.get('/visitors', getAndIncrementVisitors);

export default router;