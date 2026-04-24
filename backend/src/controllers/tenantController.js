import Tenant from '../models/Tenant.js';
import User from '../models/User.js';

// @desc    Get current tenant dashboard stats
// @route   GET /api/tenants/dashboard
// @access  Private (Admin)
export const getTenantDashboard = async (req, res) => {
    try {
        const tenant = await Tenant.findOne({ tenantId: req.user.tenantId });
        if (!tenant) {
            return res.status(404).json({ message: 'Tenant not found' });
        }

        const userCount = await User.countDocuments({ tenantId: req.user.tenantId });
        const recentUsers = await User.find({ tenantId: req.user.tenantId })
            .select('-password')
            .sort('-createdAt')
            .limit(5);

        res.json({
            companyName: tenant.companyName,
            tenantId: tenant.tenantId,
            createdAt: tenant.createdAt,
            userCount,
            recentUsers,
            storageUsed: tenant.storageUsed || 0,
            storageLimit: tenant.plan === 'enterprise' ? 100 * 1024 * 1024 * 1024 : (tenant.plan === 'professional' ? 10 * 1024 * 1024 * 1024 : 1024 * 1024 * 1024)
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({ message: 'Error fetching dashboard data' });
    }
};
