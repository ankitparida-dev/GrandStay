import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="bg-brandNavy/95 backdrop-blur-md border-b border-brandGold/20 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
                
                {/* Logo */}
                <Link to="/" className="flex items-center gap-3">
                    <img src="/logo.png" alt="GrandStay Logo" className="h-12 w-auto" />
                    <div className="hidden sm:block">
                        <span className="font-serif text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brandGoldLight to-brandGold block leading-tight">
                            GrandStay
                        </span>
                        <span className="text-[9px] tracking-[0.2em] text-brandGold uppercase block">Hotels & Events</span>
                    </div>
                </Link>

                {/* Links */}
                <ul className="hidden md:flex space-x-6 text-sm font-medium text-gray-300">
                    <li><Link to="/" className="hover:text-brandGold transition-colors">Home</Link></li>
                    <li><Link to="/hotels" className="hover:text-brandGold transition-colors">Hotels</Link></li>
                    <li><Link to="/events" className="hover:text-brandGold transition-colors">Events</Link></li>
                    
                    {/* User Links (Only visible if logged in) */}
                    {user && (
                        <>
                            <li><Link to="/my-bookings" className="hover:text-brandGold transition-colors">My Bookings</Link></li>
                            <li><Link to="/my-tickets" className="hover:text-brandGold transition-colors">My Tickets</Link></li>
                        </>
                    )}
                    
                    {/* Admin Link (Only visible if user is an admin) */}
                    {user?.role === 'admin' && (
                        <li><Link to="/admin" className="hover:text-brandGold transition-colors font-bold text-brandGold">Admin</Link></li>
                    )}
                </ul>

                {/* Auth */}
                <div className="flex items-center space-x-4">
                    {user ? (
                        <>
                            <span className="text-sm text-gray-400 hidden md:block">
                                Hi, <span className="text-brandGold font-semibold">{user.name}</span>
                            </span>
                            <button onClick={handleLogout} className="text-sm border border-brandGold/50 text-brandGold hover:bg-brandGold hover:text-brandNavy px-4 py-2 rounded-md transition-all">
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link to="/auth" className="text-sm bg-gradient-to-r from-brandGoldDark to-brandGold text-brandNavy font-bold px-6 py-2.5 rounded-md hover:shadow-[0_0_15px_rgba(201,158,86,0.4)] transition-all">
                            Login / Sign Up
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;