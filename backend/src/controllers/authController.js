import User from '../models/User.js';
import Tenant from '../models/Tenant.js';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

// Generate JWT Token with userId, role, and tenantId
const generateToken = (id, role, tenantId) => {
    return jwt.sign({ id, role, tenantId }, process.env.JWT_SECRET || 'secret123', {
        expiresIn: '30d'
    });
};

// @desc    Register a new company (tenant) and admin user
// @route   POST /api/auth/signup
// @access  Public
export const signup = async (req, res) => {
    try {
        const { companyName, adminName, email, password } = req.body;

        // Check if user already exists based on email
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // Generate a unique tenant ID
        const tenantId = companyName.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + uuidv4().substring(0, 8);

        // Create the new Tenant
        const tenant = await Tenant.create({
            tenantId,
            companyName
        });

        // Create the initial Admin User for the new tenant
        const user = await User.create({
            tenantId: tenant.tenantId,
            name: adminName,
            email,
            password,
            role: 'admin'
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                tenantId: user.tenantId,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id, user.role, user.tenantId)
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: 'Server Error during signup', error: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check for user email and include the password for validation
        const user = await User.findOne({ email }).select('+password');

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                tenantId: user.tenantId,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id, user.role, user.tenantId)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server Error during login', error: error.message });
    }
};
