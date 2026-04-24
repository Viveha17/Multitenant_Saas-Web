import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';

// Pages (to be created)
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Settings from './pages/shared/Settings';
import DashboardLayout from './components/Layout/DashboardLayout';

// Role Dashboards
import AdminDashboard from './pages/admin/AdminDashboard';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import Employees from './pages/admin/Employees';
import Roles from './pages/admin/Roles';
import SecurityDashboard from './pages/admin/SecurityDashboard';
import ActivityLogs from './pages/admin/ActivityLogs';
import Tasks from './pages/shared/Tasks';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
    
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />; // Or to a 'Not Authorized' page
    }

    return children;
};

// Auto-routing based on role on login
const RoleRedirect = () => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return null;
    
    if (user?.role === 'admin') return <Navigate to="/dashboard/admin" replace />;
    if (user?.role === 'manager') return <Navigate to="/dashboard/manager" replace />;
    if (user?.role === 'employee') return <Navigate to="/dashboard/employee" replace />;
    
    return <Navigate to="/login" replace />;
};

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected Dashboard Layout that wraps internal pages */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
            <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<RoleRedirect />} />
        
        {/* Admin only routes */}
        <Route path="admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
            </ProtectedRoute>
        } />
        
        {/* Manager routes */}
        <Route path="manager" element={
            <ProtectedRoute allowedRoles={['admin', 'manager']}>
                <ManagerDashboard />
            </ProtectedRoute>
        } />
        
        {/* Employee routes */}
        <Route path="employee" element={
            <ProtectedRoute allowedRoles={['admin', 'manager', 'employee']}>
                <EmployeeDashboard />
            </ProtectedRoute>
        } />

        {/* Shared settings page */}
        <Route path="settings" element={<Settings />} />

        {/* Task Management */}
        <Route path="tasks" element={<Tasks />} />

        {/* Employee Management (Admin/Manager only) */}
        <Route path="employees" element={
            <ProtectedRoute allowedRoles={['admin', 'manager']}>
                <Employees />
            </ProtectedRoute>
        } />

        {/* Dynamic Roles (Admin only) */}
        <Route path="roles" element={
            <ProtectedRoute allowedRoles={['admin']}>
                <Roles />
            </ProtectedRoute>
        } />

        {/* Security Monitoring (Admin only) */}
        <Route path="security" element={
            <ProtectedRoute allowedRoles={['admin']}>
                <SecurityDashboard />
            </ProtectedRoute>
        } />

        {/* Activity Logs (Admin only) */}
        <Route path="logs" element={
            <ProtectedRoute allowedRoles={['admin']}>
                <ActivityLogs />
            </ProtectedRoute>
        } />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
