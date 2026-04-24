import express from 'express';
import SecurityLog from '../models/SecurityLog.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

// @desc    Get security logs for current tenant
// @route   GET /api/security/logs
router.get('/logs', async (req, res) => {
    try {
        const logs = await SecurityLog.find({ tenantId: req.user.tenantId })
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .limit(50);
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching security logs' });
    }
});

export default router;
