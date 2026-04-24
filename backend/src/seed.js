import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Tenant from './models/Tenant.js';
import Task from './models/Task.js';

dotenv.config();

const seed = async () => {
    try {
        // Connect to MongoDB
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/multitenant_saas');
        console.log(`MongoDB Connected for seeding: ${conn.connection.host}`);

        // Clear existing data
        await User.deleteMany();
        await Tenant.deleteMany();
        await Task.deleteMany();
        console.log('Existing data cleared.');

        // 1. Create Tenant
        const tenantId = 'acme-corp-12345';
        const tenant = await Tenant.create({
            tenantId,
            companyName: 'Acme Corp',
            plan: 'professional'
        });
        console.log('Tenant created: Acme Corp');

        // 2. Create Admin User
        const admin = await User.create({
            tenantId: tenant.tenantId,
            name: 'Admin User',
            email: 'admin@acme.com',
            password: 'password123',
            role: 'admin'
        });
        console.log('Admin user created: admin@acme.com');

        // 3. Create Employee User
        const employee = await User.create({
            tenantId: tenant.tenantId,
            name: 'John Employee',
            email: 'employee@acme.com',
            password: 'password123',
            role: 'employee'
        });
        console.log('Employee user created: employee@acme.com');

        // 4. Create Initial Tasks
        await Task.create([
            {
                tenantId: tenant.tenantId,
                title: 'Initial System Setup',
                description: 'Complete the multi-tenant configuration and database seeding.',
                status: 'completed',
                priority: 'high',
                assignedTo: admin._id,
                assignedBy: admin._id,
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            },
            {
                tenantId: tenant.tenantId,
                title: 'Develop Task Management Module',
                description: 'Build the CRUD operations and UI for task management.',
                status: 'in-progress',
                priority: 'medium',
                assignedTo: employee._id,
                assignedBy: admin._id,
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
            },
            {
                tenantId: tenant.tenantId,
                title: 'Setup Notification System',
                description: 'Implement real-time notifications using Socket.io.',
                status: 'pending',
                priority: 'low',
                assignedTo: employee._id,
                assignedBy: admin._id,
                dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000)
            }
        ]);
        console.log('Initial tasks created.');

        console.log('Seeding completed successfully!');
        process.exit();
    } catch (error) {
        console.error(`Error during seeding: ${error.message}`);
        process.exit(1);
    }
};

seed();
