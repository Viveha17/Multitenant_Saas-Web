import { useContext, useState } from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import NotificationDropdown from './NotificationDropdown';

const DashboardLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const darkMode = theme === 'dark';
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Fallback for context missing or still loading
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = user.role || 'employee';

  const navLinks = [
    { name: 'Dashboard', path: `/dashboard/${role}`, icon: '📊' },
    { name: 'Tasks', path: `/dashboard/tasks`, icon: '✓', roles: ['admin', 'manager', 'employee'] },
    { name: 'Employees', path: `/dashboard/employees`, icon: '👥', roles: ['admin', 'manager'] },
    { name: 'Roles', path: `/dashboard/roles`, icon: '🔑', roles: ['admin'] },
    { name: 'Security', path: `/dashboard/security`, icon: '🛡️', roles: ['admin'] },
    { name: 'Activity Logs', path: `/dashboard/logs`, icon: '📜', roles: ['admin'] },
    { name: 'Settings', path: `/dashboard/settings`, icon: '⚙️' },
  ].filter(link => !link.roles || link.roles.includes(role));

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-dark-bg transition-colors duration-300">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-20 bg-slate-900/50 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-dark-card border-r border-slate-200 dark:border-dark-border transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-0 flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* LOGO */}
        <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-dark-border">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-purple-600">
            SaaS Platform
          </span>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-slate-200 dark:border-dark-border flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
              {user.name || 'User'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize truncate">
              {role}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navLinks.map((link) => {
            const isActive = location.pathname.startsWith(link.path);
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors group ${
                  isActive 
                    ? 'bg-brand-50 text-brand-600 dark:bg-brand-900/20 dark:text-brand-400 font-medium' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <span className="text-lg">{link.icon}</span>
                <span>{link.name}</span>
              </Link>
            )
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-200 dark:border-dark-border">
          <button
            onClick={logout}
            className="flex items-center space-x-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 w-full px-3 py-2 rounded-lg transition-colors"
          >
            <span>🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        
        {/* Top Header */}
        <header className="h-16 glass-card border-x-0 border-t-0 flex items-center justify-between px-4 lg:px-8 z-10 sticky top-0">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 mr-4"
            >
              ☰
            </button>
            <h1 className="text-lg font-semibold text-slate-800 dark:text-white hidden sm:block">
              Welcome back, {user.name ? user.name.split(' ')[0] : 'User'}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <NotificationDropdown />
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-4 lg:p-8 relative">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </div>
      </main>

    </div>
  );
};

export default DashboardLayout;
