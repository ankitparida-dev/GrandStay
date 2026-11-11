import { Link } from 'react-router-dom';

const Footer = () => (
    <footer className="site-footer">
        <div className="site-footer__main">
            <div className="site-footer__brand">
                <Link to="/" className="site-footer__wordmark">GrandStay</Link>
                <p>Thoughtful stays for wherever<br />life takes you.</p>
            </div>

            <div className="site-footer__column">
                <h2>EXPLORE</h2>
                <Link to="/">Home</Link>
                <Link to="/hotels">Find a stay</Link>
                <Link to="/admin">Manage properties</Link>
            </div>

            <div className="site-footer__column">
                <h2>YOUR STAY</h2>
                <Link to="/my-bookings">My bookings</Link>
                <Link to="/auth">Sign in</Link>
                <a href="mailto:hello@grandstay.com">Get in touch</a>
            </div>

            <div className="site-footer__note">
                <span className="eyebrow">GO WELL. STAY AWHILE.</span>
                <p>Here’s to finding a place that feels like yours.</p>
                <Link to="/hotels" className="site-footer__discover">
                    Discover your next stay <span aria-hidden="true">↗</span>
                </Link>
            </div>
        </div>

        <div className="site-footer__bottom">
            <span>© {new Date().getFullYear()} GrandStay. All rights reserved.</span>
            <a href="mailto:hello@grandstay.com">hello@grandstay.com</a>
            <a href="#top" onClick={event => {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }}>
                Back to top ↑
            </a>
        </div>
    </footer>
);

export default Footer;
