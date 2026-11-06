import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import HotelCard from '../components/HotelCard';

const Home = () => {
    const [hotels, setHotels] = useState([]);
    const [destination, setDestination] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        axios.get('/api/hotels')
            .then(res => setHotels(res.data.slice(0, 3)))
            .catch(err => console.error(err));
    }, []);

    const searchHotels = (event) => {
        event.preventDefault();
        const query = destination.trim();
        navigate(`/hotels${query ? `?search=${encodeURIComponent(query)}` : ''}`);
    };

    const browseDestination = (place) => {
        navigate(`/hotels?search=${encodeURIComponent(place)}`);
    };

    return (
        <div className="bg-white min-h-screen font-sans">
            {/* HERO SECTION */}
            <header className="relative flex min-h-[700px] items-center bg-cover bg-center sm:min-h-[740px]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542314831-c6a4d1424e81?q=80&w=1920&auto=format&fit=crop')" }}>
                <div className="absolute inset-0 bg-gradient-to-r from-[#101d18]/85 via-[#101d18]/55 to-[#101d18]/10"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#101d18]/45 via-transparent to-[#101d18]/15"></div>
                
                <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-14 pt-16 sm:px-8">
                    <p className="hero-enter mb-5 flex items-center gap-3 text-xs font-semibold tracking-[0.28em] text-[#e1c28e]">
                        <span className="h-px w-9 bg-gold"></span> A MORE BEAUTIFUL WAY TO GET AWAY
                    </p>
                    <h1 className="hero-enter hero-enter-delay-1 mb-6 max-w-3xl font-serif text-6xl font-medium leading-[0.94] tracking-tight text-white sm:text-7xl lg:text-8xl">
                        Extraordinary Stays.<br/>Unforgettable Events.
                    </h1>
                    <p className="hero-enter hero-enter-delay-2 mb-10 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
                        Book the perfect hotel for your next getaway or find the ideal venue for your special event — all in one place.
                    </p>

                    <form onSubmit={searchHotels} className="hero-enter hero-enter-delay-3 flex max-w-3xl flex-col gap-3 rounded-2xl border border-white/40 bg-white p-3 shadow-2xl shadow-black/20 transition-shadow duration-300 focus-within:shadow-[0_20px_70px_rgba(0,0,0,0.28)] sm:flex-row sm:items-center sm:rounded-full sm:p-2">
                        <label className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2">
                            <svg className="h-5 w-5 shrink-0 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" strokeWidth="1.7" /></svg>
                            <span className="min-w-0 flex-1">
                                <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#718078]">Your destination</span>
                                <input
                                    type="search"
                                    value={destination}
                                    onChange={(event) => setDestination(event.target.value)}
                                    placeholder="City, hotel or destination"
                                    className="w-full bg-transparent text-sm text-navy outline-none placeholder:text-gray-400"
                                />
                            </span>
                        </label>
                        <button type="submit" className="rounded-full bg-gold px-8 py-4 text-sm font-semibold text-[#14251f] transition hover:bg-[#d9ba84] sm:min-w-40">Find your stay <span aria-hidden="true">→</span></button>
                        <Link to="/#events" className="px-5 py-3 text-center text-sm font-semibold text-navy transition hover:text-gold sm:pr-6">Explore events</Link>
                    </form>

                    <div className="hero-enter hero-enter-delay-3 mt-5 flex flex-wrap items-center gap-2 text-xs text-white/70">
                        <span className="mr-1 font-medium">Popular escapes</span>
                        {['Bali', 'New York', 'Maldives'].map((place) => (
                            <button
                                key={place}
                                type="button"
                                onClick={() => browseDestination(place)}
                                className="rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 font-medium text-white/90 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-[#e1c28e] hover:bg-white/20 hover:text-white"
                            >
                                {place}
                            </button>
                        ))}
                    </div>
                </div>
            </header>

            {/* TRUST INDICATORS */}
            <div className="bg-lightGray border-b border-gray-200 py-8">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    <div>
                        <div className="text-gold mb-2 flex justify-center"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg></div>
                        <h3 className="text-navy font-semibold text-sm">Best Price Guarantee</h3>
                        <p className="text-gray-500 text-xs mt-1">Get the best deals, always.</p>
                    </div>
                    <div>
                        <div className="text-gold mb-2 flex justify-center"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg></div>
                        <h3 className="text-navy font-semibold text-sm">Verified Properties & Venues</h3>
                        <p className="text-gray-500 text-xs mt-1">Trusted. Safe. Premium.</p>
                    </div>
                    <div>
                        <div className="text-gold mb-2 flex justify-center"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"></path></svg></div>
                        <h3 className="text-navy font-semibold text-sm">24/7 Customer Support</h3>
                        <p className="text-gray-500 text-xs mt-1">We're here, anytime.</p>
                    </div>
                    <div>
                        <div className="text-gold mb-2 flex justify-center"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg></div>
                        <h3 className="text-navy font-semibold text-sm">Flexible Booking</h3>
                        <p className="text-gray-500 text-xs mt-1">Plans for every need.</p>
                    </div>
                </div>
            </div>

            {/* CONTENT SPLIT LAYOUT */}
            <main className="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-6 py-20 sm:px-8 lg:grid-cols-2 lg:gap-12">
                
                {/* FEATURED HOTELS */}
                <section>
                    <div className="mb-7 flex items-end justify-between gap-4">
                        <div>
                            <p className="mb-2 text-[10px] font-bold tracking-[0.22em] text-gold">CURATED FOR YOU</p>
                            <h2 className="font-serif text-4xl font-medium text-navy">Find Your Perfect Stay</h2>
                        </div>
                        <Link to="/hotels" className="flex shrink-0 items-center gap-1 text-xs font-semibold text-navy transition hover:text-gold sm:text-sm">Explore all <span aria-hidden="true">→</span></Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {hotels.map(hotel => <HotelCard key={hotel.id} hotel={hotel} />)}
                    </div>
                </section>

                {/* UPCOMING EVENTS (Mock Data) */}
                <section id="events">
                    <div className="mb-7 flex items-end justify-between gap-4">
                        <div>
                            <p className="mb-2 text-[10px] font-bold tracking-[0.22em] text-gold">MOMENTS THAT MATTER</p>
                            <h2 className="font-serif text-4xl font-medium text-navy">Plan Your Special Moments</h2>
                        </div>
                        <a href="mailto:events@grandstay.com?subject=GrandStay%20event%20enquiry" className="flex shrink-0 items-center gap-1 text-xs font-semibold text-navy transition hover:text-gold sm:text-sm">Plan an event <span aria-hidden="true">→</span></a>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Event Card 1 */}
                        <div className="luxury-card overflow-hidden rounded-2xl border border-gray-100 bg-white group">
                            <div className="relative">
                                <img src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=800&auto=format&fit=crop" alt="Wedding" className="w-full h-40 object-cover" />
                                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2 py-1 rounded text-center shadow-sm">
                                    <span className="block text-[10px] text-gray-500 font-bold uppercase">Apr</span>
                                    <span className="block text-lg font-bold text-navy leading-none">26</span>
                                </div>
                            </div>
                            <div className="p-4">
                                <h3 className="font-serif text-lg text-navy font-semibold mb-1">Dream Wedding Expo</h3>
                                <p className="text-xs text-gray-500 mb-3">📍 Bali, Indonesia</p>
                                <p className="text-xs text-gray-400 mb-4">Wedding</p>
                                <div className="flex justify-between items-center border-t pt-3">
                                    <div className="text-xs text-gray-500">From <span className="text-base font-bold text-navy">$2,500</span></div>
                                    <a href="mailto:events@grandstay.com?subject=Dream%20Wedding%20Expo%20enquiry" className="rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-navy transition hover:border-gold hover:bg-gold hover:text-white">Enquire</a>
                                </div>
                            </div>
                        </div>
                        
                        {/* Event Card 2 */}
                        <div className="luxury-card overflow-hidden rounded-2xl border border-gray-100 bg-white group">
                            <div className="relative">
                                <img src="https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop" alt="Conference" className="w-full h-40 object-cover" />
                                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2 py-1 rounded text-center shadow-sm">
                                    <span className="block text-[10px] text-gray-500 font-bold uppercase">May</span>
                                    <span className="block text-lg font-bold text-navy leading-none">10</span>
                                </div>
                            </div>
                            <div className="p-4">
                                <h3 className="font-serif text-lg text-navy font-semibold mb-1">Global Business Summit</h3>
                                <p className="text-xs text-gray-500 mb-3">📍 New York, USA</p>
                                <p className="text-xs text-gray-400 mb-4">Conference</p>
                                <div className="flex justify-between items-center border-t pt-3">
                                    <div className="text-xs text-gray-500">From <span className="text-base font-bold text-navy">$1,200</span></div>
                                    <a href="mailto:events@grandstay.com?subject=Global%20Business%20Summit%20enquiry" className="rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-navy transition hover:border-gold hover:bg-gold hover:text-white">Enquire</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <section id="about" className="bg-lightGray px-6 py-20 sm:px-8 sm:py-24">
                <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-[1fr_1.1fr] md:items-center">
                    <div className="relative overflow-hidden rounded-[2rem]">
                        <img src="https://images.unsplash.com/photo-1511818966892-d7d671e672a2?q=80&w=1200&auto=format&fit=crop" alt="Sunlit architecture at a thoughtfully selected destination" className="h-[340px] w-full object-cover sm:h-[440px]" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy/35 to-transparent"></div>
                        <span className="absolute bottom-6 left-6 rounded-full border border-white/50 bg-white/15 px-4 py-2 text-xs font-medium tracking-wide text-white backdrop-blur-md">Thoughtfully chosen. Beautifully remembered.</span>
                    </div>
                    <div className="max-w-xl">
                        <p className="mb-3 text-[10px] font-bold tracking-[0.24em] text-gold">THE GRANDSTAY DIFFERENCE</p>
                        <h2 className="mb-6 font-serif text-5xl font-medium leading-[1.05] text-navy sm:text-6xl">The best journeys feel like they were made for you.</h2>
                        <p className="mb-8 text-base leading-7 text-gray-600">From inspiring escapes to once-in-a-lifetime celebrations, we bring extraordinary places and thoughtful planning together—so you can be right where you belong.</p>
                        <Link to="/hotels" className="inline-flex items-center gap-3 rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white transition hover:bg-gold">Discover GrandStay <span aria-hidden="true">→</span></Link>
                    </div>
                </div>
            </section>

            {/* BOTTOM CTA SECTION */}
            <section className="relative mt-10 overflow-hidden bg-navy py-20 sm:py-24">
                <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full border border-gold/20"></div>
                <div className="pointer-events-none absolute -right-8 -top-20 h-72 w-72 rounded-full border border-gold/15"></div>
                <div className="max-w-7xl mx-auto px-6 relative z-10 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
                    <div>
                        <p className="text-gold text-xs font-bold tracking-widest mb-2">HOTEL & EVENT BOOKING</p>
                        <h2 className="font-serif text-4xl text-white mb-4">Your Next Experience<br/>Is Just a Click Away</h2>
                        <p className="text-gray-400 text-sm mb-6 max-w-sm">Whether it's a relaxing vacation or a milestone event, we make booking simple, seamless, and stress-free.</p>
                        <Link to="/hotels" className="inline-block bg-gold text-white px-6 py-3 rounded-md text-sm font-semibold hover:bg-goldHover transition">Explore Now &rarr;</Link>
                    </div>
                    <div className="flex justify-between text-center text-white">
                        <div>
                            <svg className="w-6 h-6 mx-auto mb-2 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                            <h4 className="text-xl font-bold">10,000+</h4>
                            <p className="text-xs text-gray-400">Hotels Worldwide</p>
                        </div>
                        <div>
                            <svg className="w-6 h-6 mx-auto mb-2 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            <h4 className="text-xl font-bold">5,000+</h4>
                            <p className="text-xs text-gray-400">Events & Venues</p>
                        </div>
                        <div>
                            <svg className="w-6 h-6 mx-auto mb-2 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            <h4 className="text-xl font-bold">1M+</h4>
                            <p className="text-xs text-gray-400">Happy Customers</p>
                        </div>
                    </div>
                </div>
            </section>

            <footer id="contact" className="bg-[#101d18] px-6 py-12 text-white sm:px-8">
                <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 sm:flex-row sm:items-end">
                    <div>
                        <p className="font-serif text-3xl font-semibold">GrandStay</p>
                        <p className="mt-2 max-w-sm text-sm leading-6 text-white/55">Exceptional stays and unforgettable moments, thoughtfully brought together.</p>
                    </div>
                    <div className="flex flex-col gap-2 text-sm sm:items-end">
                        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">We’d love to hear from you</span>
                        <a href="mailto:hello@grandstay.com" className="text-white/80 transition hover:text-gold">hello@grandstay.com</a>
                    </div>
                </div>
                <div className="mx-auto mt-9 max-w-7xl border-t border-white/10 pt-5 text-xs text-white/40">© {new Date().getFullYear()} GrandStay. Made for the moments that matter.</div>
            </footer>
        </div>
    );
};

export default Home;