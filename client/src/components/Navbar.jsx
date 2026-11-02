import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    return (
        <nav className="absolute top-0 left-0 w-full z-50 text-white py-4">
            <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2">
                    <img src="/grandstay-icon.png" alt="Logo" className="h-10" onError={(e) => e.target.style.display='none'} />
                    <div className="flex flex-col">
                        <span className="font-serif text-2xl font-bold text-white leading-none">GrandStay</span>
                        <span className="text-[9px] tracking-[0.2em] text-gold mt-1">HOTELS & EVENTS</span>
                    </div>
                </Link>

                {/* Links */}
                <ul className="hidden md:flex space-x-8 text-sm font-medium">
                    <li><Link to="/" className="text-gold border-b-2 border-gold pb-1">Home</Link></li>
                    <li><Link to="/hotels" className="hover:text-gold transition">Hotels</Link></li>
                    <li><Link to="/events" className="hover:text-gold transition">Events</Link></li>
                    <li><Link to="/about" className="hover:text-gold transition">About</Link></li>
                    <li><Link to="/contact" className="hover:text-gold transition">Contact</Link></li>
                </ul>

                {/* Auth */}
                <div className="flex items-center space-x-6">
                    <button className="text-white hover:text-gold transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </button>
                    {user ? (
                        <>
                            <span className="text-sm">Hi, {user.name}</span>
                            <button onClick={() => { logout(); navigate('/'); }} className="text-sm hover:text-gold">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/auth" className="flex items-center gap-1 text-sm hover:text-gold transition">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                                Login
                            </Link>
                            <Link to="/auth" className="bg-gold text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-goldHover transition">
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;