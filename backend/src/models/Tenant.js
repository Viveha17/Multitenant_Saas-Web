import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema({
    tenantId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    companyName: {
        type: String,
        required: true,
        trim: true
    },
    storageUsed: {
        type: Number,
        default: 0 // in bytes
    },
    plan: {
        type: String,
        enum: ['starter', 'professional', 'enterprise'],
        default: 'starter'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const Tenant = mongoose.model('Tenant', tenantSchema);
export default Tenant;
