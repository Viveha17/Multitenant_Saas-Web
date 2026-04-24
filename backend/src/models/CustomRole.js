import mongoose from 'mongoose';

const customRoleSchema = new mongoose.Schema({
    tenantId: {
        type: String,
        required: true,
        ref: 'Tenant'
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    permissions: [{
        type: String,
        enum: [
            'view_tasks', 'create_tasks', 'edit_tasks', 'delete_tasks',
            'view_employees', 'manage_employees', 
            'view_analytics', 'manage_settings',
            'manage_roles'
        ]
    }]
}, { timestamps: true });

// Ensure role names are unique per tenant
customRoleSchema.index({ tenantId: 1, name: 1 }, { unique: true });

const CustomRole = mongoose.model('CustomRole', customRoleSchema);
export default CustomRole;
