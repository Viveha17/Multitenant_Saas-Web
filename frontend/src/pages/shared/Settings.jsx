import { useContext, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';

const Settings = () => {
  const { user } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const darkMode = theme === 'dark';
  
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
  });

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Account Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your profile, preferences, and account security.</p>
      </div>

      <div className="space-y-6">
        {/* Profile Section */}
        <div className="card shadow-sm border border-slate-200 dark:border-dark-border">
          <div className="p-6 border-b border-slate-200 dark:border-dark-border">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Profile Information</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Update your personal details here.</p>
          </div>
          
          <div className="p-6">
            <div className="flex items-center space-x-6 mb-8">
              <div className="w-20 h-20 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center text-3xl font-bold border-4 border-white dark:border-dark-bg shadow-sm">
                {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <button className="btn-secondary text-sm">Change Photo</button>
                <button className="mt-2 block text-xs text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400">Remove</button>
              </div>
            </div>

            <form className="space-y-5 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                  <input type="text" name="name" value={profile.name} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                  <input type="email" name="email" value={profile.email} onChange={handleChange} className="input-field" disabled={user?.role !== 'admin'} />
                  {user?.role !== 'admin' && <p className="text-xs text-slate-500 mt-1">Contact admin to change email</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                  <input type="tel" name="phone" value={profile.phone} onChange={handleChange} className="input-field" placeholder="+1 (555) 000-0000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Role</label>
                  <input type="text" value={user?.role || 'User'} className="input-field bg-slate-50 dark:bg-slate-900/50 cursor-not-allowed capitalize" disabled />
                </div>
              </div>

              <div className="pt-4">
                <button type="button" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>

        {/* Preferences */}
        <div className="card shadow-sm border border-slate-200 dark:border-dark-border">
          <div className="p-6 border-b border-slate-200 dark:border-dark-border">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Preferences</h2>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between py-3">
              <div>
                <h3 className="text-sm font-medium text-slate-900 dark:text-white">Dark Mode</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Toggle dark appearance for the application</p>
              </div>
              <button 
                onClick={toggleTheme}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 ${darkMode ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'}`}
              >
                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${darkMode ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between py-3 border-t border-slate-100 dark:border-dark-border mt-3">
              <div>
                <h3 className="text-sm font-medium text-slate-900 dark:text-white">Email Notifications</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Receive updates about tasks and team activity</p>
              </div>
              <button 
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 bg-brand-600`}
              >
                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out translate-x-5`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
