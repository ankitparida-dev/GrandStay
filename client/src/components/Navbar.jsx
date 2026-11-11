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
        <nav className="bg-white shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2">
                    <div className="flex flex-col">
                        <span className="font-serif text-2xl font-bold text-navy leading-none">GrandStay</span>
                        <span className="text-[9px] tracking-[0.2em] text-gold font-semibold mt-1">HOTELS & EVENTS</span>
                    </div>
                </Link>

                {/* Navigation Links */}
                <ul className="hidden md:flex space-x-8 text-sm font-medium text-gray-600">
                    <li><Link to="/" className="hover:text-gold transition">Home</Link></li>
                    <li><Link to="/hotels" className="hover:text-gold transition">Hotels</Link></li>
                    
                    {/* NEW: My Bookings Link (Only visible if logged in) */}
                    {user && (
                        <li><Link to="/my-bookings" className="hover:text-gold transition font-semibold text-navy">My Bookings</Link></li>
                    )}
                    
                    {/* Admin Link (You can restrict this later based on user.role) */}
                    <li><Link to="/admin" className="hover:text-gold transition">Admin</Link></li>
                </ul>

                {/* Auth Buttons */}
                <div className="flex items-center space-x-4">
                    {user ? (
                        <>
                            <span className="text-sm text-gray-600 hidden md:block">
                                Hi, <span className="font-semibold text-navy">{user.name}</span>
                            </span>
                            <button 
                                onClick={handleLogout} 
                                className="border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-semibold hover:bg-gray-50 transition"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link 
                            to="/auth" 
                            className="bg-gold text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-goldHover transition shadow-md"
                        >
                            Login / Sign Up
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;