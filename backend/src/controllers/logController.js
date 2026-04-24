import ActivityLog from '../models/ActivityLog.js';

// @desc    Get all activity logs for current tenant
// @route   GET /api/logs
// @access  Private (Admin only)
export const getLogs = async (req, res) => {
    try {
        const logs = await ActivityLog.find({ tenantId: req.user.tenantId })
            .populate('userId', 'name email')
            .populate('taskId', 'title')
            .sort({ timestamp: -1 })
            .limit(200);

        res.json(logs);
    } catch (error) {
        console.error('Error fetching logs:', error);
        res.status(500).json({ message: 'Error fetching activity logs' });
    }
};
