import { Link } from 'react-router-dom';
import { Layers, Zap, Shield, Users } from 'lucide-react';

const Landing = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-dark-bg text-slate-800 dark:text-slate-200 transition-colors duration-300">
            {/* Header */}
            <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-dark-card/80 backdrop-blur-md border-b border-slate-200 dark:border-dark-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold">
                            T
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400">
                            TaskWave
                        </span>
                    </div>
                    <div className="flex gap-4">
                        <Link to="/login" className="btn-secondary hidden sm:inline-flex items-center">
                            Log In
                        </Link>
                        <Link to="/signup" className="btn-primary">
                            Get Started
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <main>
                <div className="relative pt-32 pb-20 sm:pt-40 sm:pb-24 overflow-hidden">
                    <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-100 via-slate-50 to-slate-50 dark:from-brand-900/40 dark:via-dark-bg dark:to-dark-bg"></div>
                    
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-slide-up">
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
                            Manage tasks with <br className="hidden sm:block" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400">
                                multi-tenant power
                            </span>
                        </h1>
                        <p className="mt-4 text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
                            TaskWave provides an isolated workspace for every client. Assign tasks, track progress, 
                            and manage teams with role-based access. Perfect for modern SaaS enterprises.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Link to="/signup" className="btn-primary text-lg px-8 py-4 w-full sm:w-auto z-10">
                                Start Free Trial
                            </Link>
                            <Link to="#features" className="btn-secondary text-lg px-8 py-4 w-full sm:w-auto z-10 transition-colors">
                                See Features
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Features */}
                <div id="features" className="py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl font-bold mb-4">Everything you need to scale</h2>
                            <p className="text-slate-600 dark:text-slate-400">Enterprise-grade tools built for performance and security.</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                { icon: Layers, title: 'Data Isolation', desc: 'Secure tenant architecture ensures client data never mixes.' },
                                { icon: Shield, title: 'Role Access', desc: 'Admin, Manager, and Employee levels with strict permissions.' },
                                { icon: Zap, title: 'Real-time Updates', desc: 'Watch tasks move across the board without refreshing.' },
                                { icon: Users, title: 'Team Management', desc: 'Easily onboard employees and group them under managers.' },
                            ].map((feature, i) => (
                                <div key={i} className="card p-6 border-slate-200 dark:border-dark-border hover:border-brand-500 transition-all hover:-translate-y-1">
                                    <div className="w-12 h-12 rounded-lg bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center mb-4 text-brand-600 dark:text-brand-400">
                                        <feature.icon size={24} />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Landing;
