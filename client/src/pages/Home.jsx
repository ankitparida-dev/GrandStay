import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import HotelCard from '../components/HotelCard';

const heroImages = import.meta.glob(
    '../assets/hero-slide-*.{avif,gif,jpg,jpeg,png,webp}',
    { eager: true, query: '?url', import: 'default' }
);

const heroSlidesCopy = [
    {
        eyebrow: 'A MORE PERSONAL WAY TO GET AWAY',
        title: ['Somewhere', 'wonderful awaits.'],
        intro: 'Find the stay that feels like you. Thoughtful hotels, memorable moments, and a little more room to breathe.',
        caption: 'YOUR NEXT CHAPTER STARTS HERE',
    },
    {
        eyebrow: 'TAKE THE SCENIC ROUTE',
        title: ['A slower', 'kind of escape.'],
        intro: 'Trade the everyday for somewhere peaceful, with thoughtful details and time to truly unwind.',
        caption: 'A LITTLE MORE ROOM TO BREATHE',
    },
    {
        eyebrow: 'FIND YOUR OWN LITTLE PARADISE',
        title: ['Make room', 'for wonder.'],
        intro: 'From sunlit coastlines to tucked-away hideaways, your next favorite place is waiting to be found.',
        caption: 'GO A LITTLE FURTHER',
    },
    {
        eyebrow: 'YOUR NEXT CHAPTER STARTS HERE',
        title: ['The best days', 'begin somewhere.'],
        intro: 'Make new memories in a stay that feels like it was made just for you.',
        caption: 'STAY FOR THE MOMENTS',
    },
];

const heroSlides = Object.entries(heroImages)
    .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath, undefined, { numeric: true }))
    .slice(0, heroSlidesCopy.length)
    .map(([path, image], index) => ({
        ...heroSlidesCopy[index],
        image,
        key: path,
    }));

const fallbackHeroBackground = Object.values(import.meta.glob(
    '../assets/hero-background.{avif,gif,jpg,jpeg,png,webp}',
    { eager: true, query: '?url', import: 'default' }
))[0];

const displayedHeroSlides = heroSlides.length > 0
    ? heroSlides
    : [{
        ...heroSlidesCopy[0],
        image: fallbackHeroBackground,
        key: 'hero-background',
    }];

const benefits = [
    { number: '01', title: 'Considered stays', detail: 'Handpicked places worth the journey.' },
    { number: '02', title: 'Clear, honest pricing', detail: 'The price you see is the price you pay.' },
    { number: '03', title: 'Here when you need us', detail: 'Real help, whenever your plans change.' },
];

const events = [
    {
        title: 'A day made for two',
        type: 'WEDDINGS & CELEBRATIONS',
        location: 'Bali, Indonesia',
        image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=1000&auto=format&fit=crop',
        alt: 'An elegant wedding reception beneath a canopy',
    },
    {
        title: 'Room for big ideas',
        type: 'MEETINGS & GATHERINGS',
        location: 'New York, USA',
        image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1000&auto=format&fit=crop',
        alt: 'A bright conference space set up for an event',
    },
];

const Home = () => {
    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch only 3 hotels for the featured section
        axios.get('/api/hotels?limit=3')
            .then(res => {
                // Safety check: ensure we get an array
                if (res.data && res.data.hotels) {
                    setHotels(res.data.hotels); 
                }
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching hotels", err);
                setLoading(false);
            });
    }, []);

    return (
        <div className="bg-white min-h-screen font-sans">
            {/* HERO SECTION */}
            <header 
                className="relative h-[75vh] min-h-[600px] flex items-center" 
                style={{ 
                    backgroundImage: "url('https://images.unsplash.com/photo-1542314831-c6a4d1424e81?q=80&w=1920&auto=format&fit=crop')", 
                    backgroundSize: 'cover', 
                    backgroundPosition: 'center' 
                }}
            >
                <div className="absolute inset-0 bg-black/40"></div>
                
                <div className="relative z-10 w-full max-w-7xl mx-auto px-6 mt-16">
                    <p className="text-white tracking-[0.2em] font-semibold mb-4 text-xs">HOTELS & EVENTS</p>
                    <h1 className="font-serif text-5xl md:text-6xl font-bold text-white leading-tight mb-6 max-w-2xl">
                        Extraordinary Stays.<br/>Unforgettable Events.
                    </h1>
                    <p className="text-white/90 text-lg max-w-xl mb-12">
                        Book the perfect hotel for your next getaway or find the ideal venue for your special event — all in one place.
                    </p>

                    {/* Floating Search Bar */}
                    <div className="bg-white p-3 rounded-xl shadow-2xl flex flex-col md:flex-row items-center gap-2 max-w-4xl">
                        <div className="flex-1 px-4 py-2 border-r border-gray-200 w-full">
                            <label className="block text-xs text-gray-500 font-semibold mb-1">Where do you want to stay?</label>
                            <input type="text" placeholder="City, hotel or destination" className="w-full text-sm text-navy outline-none" />
                        </div>
                        <div className="flex-1 px-4 py-2 border-r border-gray-200 w-full">
                            <label className="block text-xs text-gray-500 font-semibold mb-1">Check-in - Check-out</label>
                            <input type="text" placeholder="Apr 26, 2025 - Apr 28, 2025" className="w-full text-sm text-navy outline-none" />
                        </div>
                        <div className="flex-1 px-4 py-2 w-full">
                            <label className="block text-xs text-gray-500 font-semibold mb-1">Guests</label>
                            <input type="text" placeholder="2 Adults - 0 Children" className="w-full text-sm text-navy outline-none" />
                        </div>
                        <Link to="/hotels" className="bg-gold text-white px-8 py-4 rounded-lg font-semibold hover:bg-goldHover transition w-full md:w-auto text-center">
                            Search Hotels
                        </Link>
                    </div>
                </section>

            {/* TRUST INDICATORS */}
            <div className="bg-[#f8f9fa] border-b border-gray-200 py-8">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    <div>
                        <div className="text-gold mb-2 flex justify-center text-2xl">🛡️</div>
                        <h3 className="text-navy font-semibold text-sm">Best Price Guarantee</h3>
                        <p className="text-gray-500 text-xs mt-1">Get the best deals, always.</p>
                    </div>
                    <div>
                        <div className="text-gold mb-2 flex justify-center text-2xl">⭐</div>
                        <h3 className="text-navy font-semibold text-sm">Verified Properties</h3>
                        <p className="text-gray-500 text-xs mt-1">Trusted. Safe. Premium.</p>
                    </div>
                    <div>
                        <div className="text-gold mb-2 flex justify-center text-2xl">🎧</div>
                        <h3 className="text-navy font-semibold text-sm">24/7 Customer Support</h3>
                        <p className="text-gray-500 text-xs mt-1">We're here, anytime.</p>
                    </div>
                    <div>
                        <div className="text-gold mb-2 flex justify-center text-2xl">🔄</div>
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
                        <Link to="/hotels" className="text-gold text-sm font-semibold hover:underline flex items-center gap-1">View All &rarr;</Link>
                    </div>
                    
                    {loading ? (
                        <div className="text-center py-10 text-gray-500">Loading hotels...</div>
                    ) : hotels.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-xl">
                            No hotels available right now. (Is the backend running?)
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {/* SAFETY CHECK APPLIED HERE */}
                            {hotels && hotels.length > 0 ? (
                                hotels.map(hotel => <HotelCard key={hotel._id} hotel={hotel} />)
                            ) : null}
                        </div>
                    )}
                </section>

                {/* UPCOMING EVENTS (Static data for design) */}
                <section>
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <p className="text-gray-500 text-xs font-bold tracking-widest mb-1">UPCOMING EVENTS</p>
                            <h2 className="font-serif text-3xl text-navy">Plan Your Special Moments</h2>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                            </Link>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
};

export default Home;
