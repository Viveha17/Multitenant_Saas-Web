import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Layers } from 'lucide-react';

const Signup = () => {
    const [formData, setFormData] = useState({
        companyName: '',
        adminName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const { signup } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }

        setIsLoading(true);
        const result = await signup(
            formData.companyName,
            formData.adminName,
            formData.email,
            formData.password
        );

        setIsLoading(false);
        if (result.success) {
            navigate('/dashboard'); // Should hit RoleRedirect and go to Admin
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="min-h-screen flex text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-dark-bg">
            {/* Left Decor */}
            <div className="hidden lg:flex flex-1 relative bg-brand-600 dark:bg-brand-900 justify-center items-center overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-brand-400 via-brand-600 to-brand-800 opacity-80"></div>
                <div className="relative z-10 text-white max-w-lg px-10">
                    <Layers size={64} className="mb-6 stroke-1 text-brand-200" />
                    <h2 className="text-4xl font-extrabold mb-4 leading-tight">Start your personalized instance today.</h2>
                    <p className="text-brand-100 text-lg">Create your company workspace, isolated securely via our multi-tenant architecture.</p>
                </div>
            </div>

            {/* Form */}
            <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 animate-fade-in">
                <div className="mx-auto w-full max-w-sm lg:w-96">
                    <div>
                        <Link to="/" className="text-brand-600 dark:text-brand-400 font-bold text-2xl flex items-center gap-2 mb-8">
                            <span className="w-8 h-8 rounded bg-gradient-to-br from-brand-500 to-brand-700 flex justify-center items-center text-white">T</span>
                            TaskWave
                        </Link>
                        <h2 className="text-3xl font-extrabold pb-2">Create workspace</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Or <Link to="/login" className="font-medium text-brand-600 hover:text-brand-500 transition-colors">sign in to your existing account</Link>
                        </p>
                    </div>

                    <div className="mt-8">
                        {error && (
                            <div className="mb-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm border border-red-200 dark:border-red-800">
                                {error}
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium mb-1">Company Name</label>
                                <input
                                    name="companyName" type="text" required
                                    className="input-field"
                                    placeholder="Acme Corp"
                                    onChange={handleChange}
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium mb-1">Admin Name</label>
                                <input
                                    name="adminName" type="text" required
                                    className="input-field"
                                    placeholder="Jane Doe"
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Email address</label>
                                <input
                                    name="email" type="email" required
                                    className="input-field"
                                    placeholder="jane@acmecorp.com"
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Password</label>
                                <input
                                    name="password" type="password" required
                                    className="input-field"
                                    placeholder="••••••••"
                                    onChange={handleChange}
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium mb-1">Confirm Password</label>
                                <input
                                    name="confirmPassword" type="password" required
                                    className="input-field"
                                    placeholder="••••••••"
                                    onChange={handleChange}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full btn-primary py-3 mt-4 text-center justify-center flex"
                            >
                                {isLoading ? 'Setting up workspace...' : 'Register Company'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
