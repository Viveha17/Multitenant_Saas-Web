import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', permissions: [] });
  const [error, setError] = useState('');

  const availablePermissions = [
    { id: 'view_tasks', label: 'View Tasks' },
    { id: 'create_tasks', label: 'Create Tasks' },
    { id: 'edit_tasks', label: 'Edit Tasks' },
    { id: 'delete_tasks', label: 'Delete Tasks' },
    { id: 'view_employees', label: 'View Team' },
    { id: 'manage_employees', label: 'Manage Employees' },
    { id: 'view_analytics', label: 'View Analytics' },
    { id: 'manage_settings', label: 'Manage Settings' },
    { id: 'manage_roles', label: 'Manage Roles' }
  ];

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const { data } = await api.get('/roles');
      setRoles(data);
    } catch (error) {
      console.error('Failed to fetch roles', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePermission = (permId) => {
    setNewRole(prev => {
      if (prev.permissions.includes(permId)) {
        return { ...prev, permissions: prev.permissions.filter(p => p !== permId) };
      } else {
        return { ...prev, permissions: [...prev.permissions, permId] };
      }
    });
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!newRole.name) return setError('Role name is required');
    if (newRole.permissions.length === 0) return setError('Select at least one permission');

    try {
      const { data } = await api.post('/roles', newRole);
      setRoles([...roles, data]);
      setIsModalOpen(false);
      setNewRole({ name: '', permissions: [] });
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create role');
    }
  };

  const handleDeleteRole = async (roleId) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;
    try {
      await api.delete(`/roles/${roleId}`);
      setRoles(roles.filter(r => r._id !== roleId));
    } catch (error) {
      console.error('Failed to delete role', error);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading roles...</div>;

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dynamic Role Management</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Define custom roles and assign granular permissions.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <span>+</span>
          <span>Create Custom Role</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role) => (
          <div key={role._id} className="card p-6 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white capitalize">{role.name}</h3>
                <button 
                  onClick={() => handleDeleteRole(role._id)}
                  className="text-slate-400 hover:text-red-500 transition-colors"
                >
                  🗑️
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mb-6">
                {role.permissions.map(perm => (
                  <span key={perm} className="px-2 py-1 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-400 text-xs font-medium rounded border border-brand-100 dark:border-brand-800">
                    {perm.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-xs text-slate-500">
              Created on {new Date(role.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}

        {roles.length === 0 && (
          <div className="col-span-full border-2 border-dashed border-slate-200 dark:border-dark-border rounded-xl p-12 text-center">
            <p className="text-slate-500">No custom roles defined yet. Create one to get started.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="card w-full max-w-lg p-6 animate-scale-in">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">New Custom Role</h2>
            {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium">{error}</div>}
            
            <form onSubmit={handleCreateRole} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Role Name</label>
                <input 
                  required 
                  type="text" 
                  className="input-field" 
                  value={newRole.name} 
                  onChange={e => setNewRole({...newRole, name: e.target.value})} 
                  placeholder="e.g. Quality Assurance" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Assign Permissions</label>
                <div className="grid grid-cols-2 gap-3">
                  {availablePermissions.map(perm => (
                    <label 
                      key={perm.id} 
                      className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${
                        newRole.permissions.includes(perm.id)
                          ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/20 dark:border-brand-800 dark:text-brand-400'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600 dark:border-dark-border dark:text-slate-400'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        checked={newRole.permissions.includes(perm.id)}
                        onChange={() => handleTogglePermission(perm.id)}
                      />
                      <span className="text-xs font-semibold">{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-200 dark:border-dark-border">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Role</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Roles;
