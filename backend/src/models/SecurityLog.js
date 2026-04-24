import mongoose from 'mongoose';

const securityLogSchema = new mongoose.Schema({
    tenantId: {
        type: String,
        required: true,
        ref: 'Tenant'
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    action: {
        type: String,
        required: true
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'low'
    },
    details: {
        type: String
    },
    ipAddress: String,
    status: {
        type: String,
        enum: ['success', 'blocked', 'warning'],
        default: 'success'
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const SecurityLog = mongoose.model('SecurityLog', securityLogSchema);
export default SecurityLog;
