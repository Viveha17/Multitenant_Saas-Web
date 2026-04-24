import express from 'express';
import { getLogs } from '../controllers/logController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.use(protect);

// GET /api/logs — admin only
router.get('/', authorize('admin'), getLogs);

export default router;
