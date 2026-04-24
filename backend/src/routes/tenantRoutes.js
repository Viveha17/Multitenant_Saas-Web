import express from 'express';
import { getTenantDashboard } from '../controllers/tenantController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.route('/dashboard').get(protect, authorize('admin'), getTenantDashboard);

export default router;
