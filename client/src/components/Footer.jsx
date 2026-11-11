import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-brandNavyLight border-t border-brandGold/20 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
                
                {/* Brand & Description */}
                <div className="col-span-1 md:col-span-1">
                    <Link to="/" className="flex items-center gap-3 mb-4">
                        <img src="/logo.png" alt="GrandStay Logo" className="h-10 w-auto" />
                        <div>
                            <span className="font-serif text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brandGoldLight to-brandGold block leading-tight">
                                GrandStay
                            </span>
                            <span className="text-[8px] tracking-[0.2em] text-brandGold uppercase block">Hotels & Events</span>
                        </div>
                    </Link>
                    <p className="text-gray-400 text-sm leading-relaxed mb-6">
                        Discover exceptional stays and unforgettable event venues. We make booking simple, seamless, and stress-free.
                    </p>
                    <div className="flex gap-4">
                        {/* Social Icons (Placeholders) */}
                        <a href="#" className="w-8 h-8 rounded-full bg-brandNavy border border-brandGold/30 flex items-center justify-center text-brandGold hover:bg-brandGold hover:text-brandNavy transition-colors">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                        </a>
                        <a href="#" className="w-8 h-8 rounded-full bg-brandNavy border border-brandGold/30 flex items-center justify-center text-brandGold hover:bg-brandGold hover:text-brandNavy transition-colors">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                        </a>
                    </div>
                </div>

                {/* Quick Links */}
                <div>
                    <h4 className="text-white font-serif text-lg mb-4">Explore</h4>
                    <ul className="space-y-3">
                        <li><Link to="/hotels" className="text-gray-400 hover:text-brandGold text-sm transition-colors">Find Hotels</Link></li>
                        <li><Link to="/events" className="text-gray-400 hover:text-brandGold text-sm transition-colors">Upcoming Events</Link></li>
                        <li><Link to="/my-bookings" className="text-gray-400 hover:text-brandGold text-sm transition-colors">My Bookings</Link></li>
                    </ul>
                </div>

                {/* Support */}
                <div>
                    <h4 className="text-white font-serif text-lg mb-4">Support</h4>
                    <ul className="space-y-3">
                        <li><a href="#" className="text-gray-400 hover:text-brandGold text-sm transition-colors">Help Center</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-brandGold text-sm transition-colors">Cancellation Policy</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-brandGold text-sm transition-colors">Contact Us</a></li>
                    </ul>
                </div>

                {/* Newsletter */}
                <div>
                    <h4 className="text-white font-serif text-lg mb-4">Newsletter</h4>
                    <p className="text-gray-400 text-sm mb-4">Subscribe for exclusive offers and updates.</p>
                    <form className="flex flex-col gap-2">
                        <input 
                            type="email" 
                            placeholder="Your email address" 
                            className="bg-brandNavy border border-brandGold/30 text-white px-4 py-2 rounded-md focus:outline-none focus:border-brandGold text-sm"
                        />
                        <button type="submit" className="bg-brandGold text-brandNavy font-bold px-4 py-2 rounded-md hover:bg-brandGoldLight transition text-sm">
                            Subscribe
                        </button>
                    </form>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-brandGold/20 flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-gray-500 text-xs">
                    &copy; {new Date().getFullYear()} GrandStay. All rights reserved.
                </p>
                <div className="flex gap-6 text-xs text-gray-500">
                    <a href="#" className="hover:text-brandGold transition-colors">Privacy Policy</a>
                    <a href="#" className="hover:text-brandGold transition-colors">Terms of Service</a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;