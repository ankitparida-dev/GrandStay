import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import brandIcon from '../assets/grandstay-icon.png';

const Navbar = ({ theme, onToggleTheme }) => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="site-nav">
            <div className="site-nav__inner">
                
                {/* LOGO IMAGE */}
                <Link to="/" className="site-nav__brand">
                    <img src={brandIcon} alt="" className="site-nav__brand-icon" />
                    <span className="site-nav__brand-copy">
                        <span className="site-nav__brand-name">GrandStay</span>
                        <span className="site-nav__brand-caption">HOTELS & EVENTS</span>
                    </span>
                </Link>

                {/* Links */}
                <ul className="site-nav__links">
                    <li><NavLink to="/">Home</NavLink></li>
                    <li><NavLink to="/hotels">Hotels</NavLink></li>
                    <li><NavLink to="/events">Events</NavLink></li>
                    {user && (
                        <li><NavLink to="/my-bookings">My Bookings</NavLink></li>
                    )}
                    <li><NavLink to="/admin">Admin</NavLink></li>
                </ul>

                {/* Auth */}
                <div className="site-nav__actions">
                    <button
                        type="button"
                        className="theme-toggle"
                        onClick={onToggleTheme}
                        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        {theme === 'dark' ? (
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="12" cy="12" r="4" />
                                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
                            </svg>
                        )}
                        <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                    </button>
                    {user ? (
                        <>
                            <span className="site-nav__greeting">
                                Hi, <strong>{user.name}</strong>
                            </span>
                            <button onClick={handleLogout} className="site-nav__login site-nav__login--quiet">
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link to="/auth" className="site-nav__login">
                            Sign in <span aria-hidden="true">↗</span>
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;