import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-white/20 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            AptitudeMaster
                        </Link>
                    </div>
                    <div className="flex items-center space-x-6">
                        {user ? (
                            <>
                                {/* Common Links */}
                                {!user.role || user.role === 'user' ? (
                                    <>
                                        <Link to="/dashboard" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">Dashboard</Link>
                                        <Link to="/history" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">History</Link>
                                    </>
                                ) : null}

                                {/* Admin Only Link */}
                                {user.role === 'admin' && (
                                    <>
                                        <Link to="/admin" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">Manage Questions</Link>
                                    </>
                                )}

                                <div className="flex items-center space-x-4">
                                    <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${user.role === 'admin' ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-indigo-50 text-indigo-700 border-indigo-100'}`}>
                                        <User size={16} />
                                        <span className="text-sm font-semibold capitalize">{user.name}</span>
                                    </div>
                                    <button
                                        onClick={() => { logout(); navigate('/login'); }}
                                        className="text-gray-500 hover:text-red-600 transition-colors"
                                    >
                                        <LogOut size={20} />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">Login</Link>
                                <Link to="/register" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium shadow-lg hover:shadow-indigo-500/30">Get Started</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
