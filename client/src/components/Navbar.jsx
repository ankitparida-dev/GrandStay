import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useContext, useLayoutEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [theme, setTheme] = useState(() => (
        window.localStorage.getItem('grandstay-theme') === 'dark' ? 'dark' : 'light'
    ));

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.backgroundColor = theme === 'light' ? '#fff' : '';
        document.body.style.background = theme === 'light' ? '#fff' : '';
        window.localStorage.setItem('grandstay-theme', theme);
    }, [theme]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const toggleTheme = () => {
        setTheme(currentTheme => currentTheme === 'dark' ? 'light' : 'dark');
    };

    return (
        <nav
            className={`${theme === 'light' ? 'bg-white/95' : 'bg-brandNavy/95'} backdrop-blur-md border-b border-brandGold/20 sticky top-0 z-50`}
            style={theme === 'light' ? { backgroundColor: '#fff' } : undefined}
        >
            <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
                
                {/* Logo */}
                <Link to="/" className="flex items-center gap-3">
                    <img src="/logo.png" alt="GrandStay Logo" className="h-12 w-auto" />
                    <div className="hidden sm:block">
                        <span className="font-serif text-2xl font-bold text-gold block leading-tight">
                            GrandStay
                        </span>
                        <span className="text-[9px] tracking-[0.2em] text-gold uppercase block">Hotels & Events</span>
                    </div>
                </Link>

                {/* Links */}
                <ul className={`hidden md:flex space-x-6 text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-gray-300'}`}>
                    <li><NavLink to="/" className="navbar-link">Home</NavLink></li>
                    <li><NavLink to="/hotels" className="navbar-link">Hotels</NavLink></li>
                    <li><NavLink to="/events" className="navbar-link">Events</NavLink></li>

                    {/* User Links (Only visible if logged in) */}
                    {user && (
                        <>
                            <li><NavLink to="/my-bookings" className="navbar-link">My Bookings</NavLink></li>
                            <li><NavLink to="/my-tickets" className="navbar-link">My Tickets</NavLink></li>
                        </>
                    )}

                    {/* Admin Link (Only visible if user is an admin) */}
                    {user?.role === 'admin' && (
                        <li><NavLink to="/admin" className="navbar-link">Admin</NavLink></li>
                    )}
                </ul>

                {/* Auth */}
                <div className="flex items-center space-x-4">
                    <button
                        type="button"
                        className="theme-toggle"
                        onClick={toggleTheme}
                        aria-label="Toggle dark mode"
                        aria-pressed={theme === 'dark'}
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        {theme === 'dark' ? (
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="12" cy="12" r="4" />
                                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z" />
                            </svg>
                        )}
                    </button>
                    {user ? (
                        <>
                            <span className={`text-sm hidden md:block ${theme === 'light' ? 'text-black' : 'text-gray-400'}`}>
                                Hi, <span className={`${theme === 'light' ? 'text-black' : 'text-brandGold'} font-semibold`}>{user.name}</span>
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