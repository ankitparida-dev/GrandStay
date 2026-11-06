import { useContext, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import brandIcon from '../assets/grandstay-icon.png';

const links = [
    { label: 'Home', to: '/' },
    { label: 'Hotels', to: '/hotels' },
    { label: 'Events', to: '/#events' },
    { label: 'About', to: '/#about' },
    { label: 'Contact', to: '/#contact' },
];

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [searchOpen, setSearchOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);

    const submitSearch = (event) => {
        event.preventDefault();
        const query = search.trim();
        navigate(`/hotels${query ? `?search=${encodeURIComponent(query)}` : ''}`);
        setSearch('');
        setSearchOpen(false);
        setMenuOpen(false);
    };

    const linkClass = (isActive) =>
        `relative py-2 text-sm font-medium transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform hover:text-gold hover:after:scale-x-100 ${isActive ? 'text-gold after:scale-x-100' : 'text-white/80'}`;

    const isCurrentLink = (to, isActive) =>
        to.startsWith('/#')
            ? location.pathname === '/' && location.hash === to.slice(1) && isActive
            : to === '/'
                ? isActive && location.hash === ''
            : isActive;

    const closeMenus = () => {
        setMenuOpen(false);
        setSearchOpen(false);
    };

    return (
        <header
            onKeyDown={(event) => {
                if (event.key === 'Escape') {
                    setMenuOpen(false);
                    setSearchOpen(false);
                }
            }}
            className="sticky top-0 z-50 border-b border-white/10 bg-[#14251f]/95 text-white shadow-[0_8px_30px_rgba(9,20,16,0.12)] backdrop-blur-xl"
        >
            <nav aria-label="Main navigation" className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8">
                <Link to="/" className="group flex shrink-0 items-center gap-3" aria-label="GrandStay home">
                    <img
                        src={brandIcon}
                        alt=""
                        className="h-10 w-10 object-contain transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105"
                        onError={(event) => { event.currentTarget.style.display = 'none'; }}
                    />
                    <span className="flex flex-col leading-none">
                        <span className="font-serif text-[1.8rem] font-semibold tracking-wide text-white">GrandStay</span>
                        <span className="mt-1 text-[9px] font-medium tracking-[0.24em] text-gold">STAYS · EVENTS · MOMENTS</span>
                    </span>
                </Link>

                <div className="hidden items-center gap-8 md:flex">
                    {links.map(({ label, to }) => (
                        <NavLink
                            key={label}
                            to={to}
                            end={to === '/'}
                            className={({ isActive }) => linkClass(isCurrentLink(to, isActive))}
                            onClick={closeMenus}
                        >
                            {label}
                        </NavLink>
                    ))}
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                    <button
                        type="button"
                        aria-label={searchOpen ? 'Close hotel search' : 'Search hotels'}
                        aria-expanded={searchOpen}
                        aria-controls="navbar-hotel-search-form"
                        onClick={() => {
                            setSearchOpen((open) => !open);
                            setMenuOpen(false);
                        }}
                        className="grid h-10 w-10 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-gold"
                    >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="m20 20-4.2-4.2m1.7-5.3a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                        </svg>
                    </button>
                    {user ? (
                        <>
                            <span className="hidden text-sm text-white/75 lg:inline">Welcome, {user.name}</span>
                            <button
                                type="button"
                                onClick={() => { logout(); navigate('/'); }}
                                className="hidden rounded-full border border-white/25 px-4 py-2 text-sm font-medium transition hover:border-gold hover:text-gold sm:inline-flex"
                            >
                                Sign out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/auth" onClick={closeMenus} className="hidden px-2 py-2 text-sm font-medium text-white/85 transition hover:text-gold sm:inline-flex">
                                Sign in
                            </Link>
                            <Link to="/auth?mode=register" onClick={closeMenus} className="hidden rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-[#14251f] shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-[#d9ba84] sm:inline-flex">
                                Join GrandStay
                            </Link>
                        </>
                    )}
                    <button
                        type="button"
                        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-navigation-menu"
                        onClick={() => {
                            setMenuOpen((open) => !open);
                            setSearchOpen(false);
                        }}
                        className="grid h-10 w-10 place-items-center rounded-full text-white transition hover:bg-white/10 md:hidden"
                    >
                        {menuOpen ? (
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="m6 6 12 12M18 6 6 18" /></svg>
                        ) : (
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="M4 7h16M4 12h16M4 17h16" /></svg>
                        )}
                    </button>
                </div>
            </nav>

            {searchOpen && (
                <form id="navbar-hotel-search-form" role="search" onSubmit={submitSearch} className="absolute right-4 top-[calc(100%+0.65rem)] z-50 flex w-[min(92vw,26rem)] items-center gap-2 rounded-2xl border border-white/10 bg-[#14251f] p-3 shadow-2xl sm:right-8">
                    <label className="sr-only" htmlFor="navbar-hotel-search">Search by destination or hotel</label>
                    <input
                        id="navbar-hotel-search"
                        autoFocus
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Where would you like to go?"
                        className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                    />
                    <button type="submit" className="rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-[#14251f] transition hover:bg-[#d9ba84]">
                        Search
                    </button>
                </form>
            )}

            {menuOpen && (
                <div id="mobile-navigation-menu" className="border-t border-white/10 bg-[#14251f] px-5 pb-5 pt-2 md:hidden">
                    <div className="mx-auto flex max-w-7xl flex-col">
                        {links.map(({ label, to }) => (
                            <NavLink key={label} to={to} end={to === '/'} onClick={closeMenus} className="border-b border-white/10 py-3 text-sm font-medium text-white/85 transition hover:text-gold">
                                {label}
                            </NavLink>
                        ))}
                        {user ? (
                            <button type="button" onClick={() => { logout(); navigate('/'); }} className="py-3 text-left text-sm font-medium text-white/85">
                                Sign out
                            </button>
                        ) : (
                            <Link to="/auth?mode=register" onClick={closeMenus} className="mt-4 rounded-full bg-gold px-5 py-3 text-center text-sm font-semibold text-[#14251f]">
                                Sign in or join
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;
