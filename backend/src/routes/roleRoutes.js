import express from 'express';
import { getRoles, createRole, updateRole, deleteRole } from '../controllers/roleController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getRoles)
    .post(authorize('admin'), createRole);

router.route('/:id')
    .put(authorize('admin'), updateRole)
    .delete(authorize('admin'), deleteRole);

export default router;
