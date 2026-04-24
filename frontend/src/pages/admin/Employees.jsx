import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';

const Employees = () => {
  const { user } = useContext(AuthContext);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEmployee, setNewEmployee] = useState({ name: '', email: '', password: '', role: 'employee' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const { data } = await api.get('/users');
      setEmployees(data);
    } catch (error) {
      console.error('Failed to fetch employees', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/users', newEmployee);
      setEmployees([...employees, data]);
      setIsModalOpen(false);
      setNewEmployee({ name: '', email: '', password: '', role: 'employee' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee');
    }
  };

  const handleUpdateRole = async (empId, newRole) => {
    try {
      const { data } = await api.put(`/users/${empId}/role`, { role: newRole });
      setEmployees(employees.map(emp => emp._id === empId ? { ...emp, role: data.role } : emp));
    } catch (error) {
      console.error('Failed to update role', error);
    }
  };

  const handleDeleteEmployee = async (empId) => {
    if (empId === user._id) {
      alert("You cannot delete yourself.");
      return;
    }
    if (!window.confirm('Are you sure you want to remove this employee?')) return;
    try {
      await api.delete(`/users/${empId}`);
      setEmployees(employees.filter(emp => emp._id !== empId));
    } catch (error) {
      console.error('Failed to delete employee', error);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading employees...</div>;

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Employee Management</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your team members and their roles.</p>
        </div>
        {user?.role === 'admin' && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="mt-4 sm:mt-0 btn-primary flex items-center space-x-2"
          >
            <span>+</span>
            <span>Add Employee</span>
          </button>
        )}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800 dark:text-slate-400 border-b border-slate-200 dark:border-dark-border">
              <tr>
                <th className="px-6 py-3">Member</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Status</th>
                {user?.role === 'admin' && <th className="px-6 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
              {employees.map((emp) => (
                <tr key={emp._id} className="bg-white dark:bg-dark-card hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-xs">
                        {emp.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-900 dark:text-white">{emp.name} {emp._id === user._id && '(You)'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{emp.email}</td>
                  <td className="px-6 py-4">
                    {user?.role === 'admin' && emp._id !== user._id ? (
                      <select 
                        value={emp.role} 
                        onChange={(e) => handleUpdateRole(emp._id, e.target.value)}
                        className="bg-transparent border-none focus:ring-0 text-sm font-medium p-0 text-slate-700 dark:text-slate-300 cursor-pointer hover:text-brand-600"
                      >
                        <option value="employee">Employee</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : (
                      <span className="capitalize font-medium text-slate-700 dark:text-slate-300">{emp.role}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                      Active
                    </span>
                  </td>
                  {user?.role === 'admin' && (
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeleteEmployee(emp._id)}
                        className={`p-1.5 text-slate-400 hover:text-red-500 transition-colors rounded ${emp._id === user._id ? 'opacity-0 cursor-default' : 'hover:bg-red-50 dark:hover:bg-red-900/20'}`}
                        disabled={emp._id === user._id}
                        title="Remove Employee"
                      >
                        🗑️
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Add New Employee</h2>
            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4 text-sm font-medium">
                {error}
              </div>
            )}
            <form onSubmit={handleCreateEmployee} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input required type="text" className="input-field" value={newEmployee.name} onChange={e => setNewEmployee({...newEmployee, name: e.target.value})} placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                <input required type="email" className="input-field" value={newEmployee.email} onChange={e => setNewEmployee({...newEmployee, email: e.target.value})} placeholder="john@company.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Temporary Password</label>
                <input required type="password" minLength={6} className="input-field" value={newEmployee.password} onChange={e => setNewEmployee({...newEmployee, password: e.target.value})} placeholder="••••••••" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Initial Role</label>
                <select className="input-field" value={newEmployee.role} onChange={e => setNewEmployee({...newEmployee, role: e.target.value})}>
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-200 dark:border-dark-border mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
