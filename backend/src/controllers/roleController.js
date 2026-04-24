import CustomRole from '../models/CustomRole.js';

// @desc    Get all roles for current tenant
// @route   GET /api/roles
// @access  Private
export const getRoles = async (req, res) => {
    try {
        const roles = await CustomRole.find({ tenantId: req.user.tenantId });
        res.json(roles);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching roles' });
    }
};

// @desc    Create a new custom role
// @route   POST /api/roles
// @access  Private (Admin)
export const createRole = async (req, res) => {
    try {
        const { name, permissions } = req.body;

        const roleExists = await CustomRole.findOne({ tenantId: req.user.tenantId, name });
        if (roleExists) {
            return res.status(400).json({ message: 'Role with this name already exists' });
        }

        const role = await CustomRole.create({
            tenantId: req.user.tenantId,
            name,
            permissions
        });

        res.status(201).json(role);
    } catch (error) {
        res.status(500).json({ message: 'Error creating role', error: error.message });
    }
};

// @desc    Update a custom role
// @route   PUT /api/roles/:id
// @access  Private (Admin)
export const updateRole = async (req, res) => {
    try {
        const role = await CustomRole.findById(req.params.id);

        if (!role || role.tenantId !== req.user.tenantId) {
            return res.status(404).json({ message: 'Role not found' });
        }

        role.name = req.body.name || role.name;
        role.permissions = req.body.permissions || role.permissions;

        await role.save();
        res.json(role);
    } catch (error) {
        res.status(500).json({ message: 'Error updating role' });
    }
};

// @desc    Delete a custom role
// @route   DELETE /api/roles/:id
// @access  Private (Admin)
export const deleteRole = async (req, res) => {
    try {
        const role = await CustomRole.findById(req.params.id);

        if (!role || role.tenantId !== req.user.tenantId) {
            return res.status(404).json({ message: 'Role not found' });
        }

        await role.deleteOne();
        res.json({ message: 'Role removed' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting role' });
    }
};
