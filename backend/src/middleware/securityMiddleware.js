import SecurityLog from '../models/SecurityLog.js';

/**
 * Middleware to monitor and prevent cross-tenant access attempts.
 * It checks if any resource being accessed belongs to a different tenant.
 */
export const monitorSecurity = async (req, res, next) => {
    const originalJson = res.json;
    const user = req.user;

    // We override res.json to catch if any data being sent back belongs to another tenant
    res.json = function (data) {
        if (user && data && !Array.isArray(data)) {
            // Check if single object being returned has a tenantId and if it matches
            if (data.tenantId && data.tenantId !== user.tenantId) {
                logSuspiciousActivity(req, 'Unauthorized Cross-Tenant Data Access', 'high', `Attempted to access resource of tenant ${data.tenantId}`);
                return res.status(403).json({ message: 'Security Breach: Unauthorized cross-tenant access detected.' });
            }
        } else if (user && Array.isArray(data)) {
            // Check if any item in array belongs to another tenant
            const compromised = data.some(item => item.tenantId && item.tenantId !== user.tenantId);
            if (compromised) {
                logSuspiciousActivity(req, 'Unauthorized Cross-Tenant List Access', 'critical', `Attempted to fetch list containing other tenant data`);
                return res.status(403).json({ message: 'Security Breach: List contains unauthorized tenant data.' });
            }
        }
        return originalJson.call(this, data);
    };

    next();
};

export const logSuspiciousActivity = async (req, action, severity = 'medium', details = '') => {
    try {
        await SecurityLog.create({
            tenantId: req.user?.tenantId || 'unknown',
            userId: req.user?._id,
            action,
            severity,
            details,
            ipAddress: req.ip || req.headers['x-forwarded-for'] || 'unknown',
            status: 'blocked'
        });
        console.warn(`[SECURITY ALERT] ${action} by user ${req.user?._id} from tenant ${req.user?.tenantId}`);
    } catch (error) {
        console.error('Failed to log security activity:', error);
    }
};
