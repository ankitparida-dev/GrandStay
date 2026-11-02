import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import HotelCard from '../components/HotelCard';

const Home = () => {
    const [hotels, setHotels] = useState([]);

    useEffect(() => {
        axios.get('/api/hotels')
            .then(res => setHotels(res.data.slice(0, 3)))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="bg-white min-h-screen font-sans">
            {/* HERO SECTION */}
            <header className="relative h-[80vh] min-h-[600px] flex items-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542314831-c6a4d1424e81?q=80&w=1920&auto=format&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div className="absolute inset-0 bg-black/40"></div>
                
                <div className="relative z-10 w-full max-w-7xl mx-auto px-6 mt-16">
                    <p className="text-white tracking-[0.2em] font-semibold mb-4 text-xs">HOTELS & EVENTS</p>
                    <h1 className="font-serif text-5xl md:text-7xl font-bold text-white leading-tight mb-6 max-w-2xl">
                        Extraordinary Stays.<br/>Unforgettable Events.
                    </h1>
                    <p className="text-white/90 text-lg max-w-xl mb-12">
                        Book the perfect hotel for your next getaway or find the ideal venue for your special event — all in one place.
                    </p>

                    {/* Floating Search Bar */}
                    <div className="bg-white p-3 rounded-xl shadow-2xl flex flex-col md:flex-row items-center gap-2 max-w-5xl">
                        <div className="flex-1 px-4 py-2 border-r border-gray-200">
                            <label className="block text-xs text-gray-500 font-semibold mb-1">Where do you want to stay?</label>
                            <input type="text" placeholder="City, hotel or destination" className="w-full text-sm text-navy outline-none" />
                        </div>
                        <div className="flex-1 px-4 py-2 border-r border-gray-200">
                            <label className="block text-xs text-gray-500 font-semibold mb-1">Check-in - Check-out</label>
                            <input type="text" placeholder="Apr 26, 2025 - Apr 28, 2025" className="w-full text-sm text-navy outline-none" />
                        </div>
                        <div className="flex-1 px-4 py-2 border-r border-gray-200">
                            <label className="block text-xs text-gray-500 font-semibold mb-1">Guests</label>
                            <input type="text" placeholder="2 Adults - 0 Children" className="w-full text-sm text-navy outline-none" />
                        </div>
                        <button className="bg-gold text-white px-8 py-4 rounded-lg font-semibold hover:bg-goldHover transition w-full md:w-auto">Search Hotels</button>
                        <button className="bg-navy text-white px-6 py-4 rounded-lg font-semibold hover:bg-black transition w-full md:w-auto mt-2 md:mt-0">Search Events</button>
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
            <main className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12">
                
                {/* FEATURED HOTELS */}
                <section>
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <p className="text-gray-500 text-xs font-bold tracking-widest mb-1">FEATURED HOTELS</p>
                            <h2 className="font-serif text-3xl text-navy">Find Your Perfect Stay</h2>
                        </div>
                        <Link to="/hotels" className="text-gold text-sm font-semibold hover:underline flex items-center gap-1">View All Hotels &rarr;</Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {hotels.map(hotel => <HotelCard key={hotel.id} hotel={hotel} />)}
                    </div>
                </section>

                {/* UPCOMING EVENTS (Mock Data) */}
                <section>
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <p className="text-gray-500 text-xs font-bold tracking-widest mb-1">UPCOMING EVENTS</p>
                            <h2 className="font-serif text-3xl text-navy">Plan Your Special Moments</h2>
                        </div>
                        <Link to="/events" className="text-gold text-sm font-semibold hover:underline flex items-center gap-1">View All Events &rarr;</Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Event Card 1 */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group">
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
                                    <button className="border border-gray-200 text-gray-600 px-3 py-1 rounded text-xs hover:bg-gray-50 transition">View Details</button>
                                </div>
                            </div>
                        </div>
                        
                        {/* Event Card 2 */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group">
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
                                    <button className="border border-gray-200 text-gray-600 px-3 py-1 rounded text-xs hover:bg-gray-50 transition">View Details</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* BOTTOM CTA SECTION */}
            <section className="relative bg-navy py-20 mt-10">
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
        </div>
    );
};

export default Home;