import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // <-- IMPORT LINK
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
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [hotelRes, eventRes] = await Promise.all([
                    axios.get('/api/hotels?limit=3'),
                    axios.get('/api/events')
                ]);
                
                setHotels(hotelRes.data.hotels || []);
                setEvents(eventRes.data.slice(0, 2) || []);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching data", err);
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="bg-brandNavy min-h-screen font-sans">
            {/* HERO SECTION */}
            <header className="relative h-[85vh] flex items-center justify-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542314831-c6a4d1424e81?q=80&w=1920&auto=format&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div className="absolute inset-0 bg-brandNavy/70"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-brandNavy via-transparent to-transparent"></div>
                
                <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
                    <p className="text-brandGold tracking-[0.3em] font-semibold mb-6 text-sm uppercase">Stay • Celebrate • Create Memories</p>
                    <h1 className="font-serif text-5xl md:text-7xl font-bold leading-tight mb-8">
                        Extraordinary Stays.<br/>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-brandGoldLight to-brandGoldDark">
                            Unforgettable Events.
                        </span>
                    </h1>
                    <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto mb-10 font-light">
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

            <main className="max-w-7xl mx-auto px-6 py-20">
                
                {/* FEATURED HOTELS SECTION */}
                <section className="mb-24">
                    <div className="flex justify-between items-end mb-12 border-b border-brandGold/20 pb-4">
                        <div>
                            <p className="text-brandGold text-xs font-bold tracking-widest mb-2">CURATED FOR YOU</p>
                            <h2 className="font-serif text-4xl text-white">Find Your Perfect Stay</h2>
                        </div>
                        <Link to="/hotels" className="text-brandGold hover:text-brandGoldLight transition flex items-center gap-2 text-sm font-semibold">
                            View All Hotels &rarr;
                        </Link>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brandGold"></div></div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {hotels.map(hotel => <HotelCard key={hotel._id} hotel={hotel} />)}
                        </div>
                    )}
                </section>

                {/* UPCOMING EVENTS SECTION */}
                <section>
                    <div className="flex justify-between items-end mb-12 border-b border-brandGold/20 pb-4">
                        <div>
                            <p className="text-brandGold text-xs font-bold tracking-widest mb-2">DISCOVER</p>
                            <h2 className="font-serif text-4xl text-white">Plan Your Special Moments</h2>
                        </div>
                        <Link to="/events" className="text-brandGold hover:text-brandGoldLight transition flex items-center gap-2 text-sm font-semibold">
                            View All Events &rarr;
                        </Link>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brandGold"></div></div>
                    ) : events.length === 0 ? (
                        <p className="text-gray-400">No upcoming events found.</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {events.map(event => (
                                <div key={event._id} className="bg-brandNavyLight border border-brandGold/20 rounded-xl overflow-hidden group hover:border-brandGold/60 hover:shadow-[0_0_30px_rgba(201,158,86,0.15)] transition-all duration-500 flex flex-col sm:flex-row">
                                    
                                    {/* Event Image */}
                                    <div className="relative w-full sm:w-2/5 h-48 sm:h-auto overflow-hidden">
                                        <img src={event.image} alt={event.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                        <div className="absolute top-4 left-4 bg-brandGold text-brandNavy px-3 py-1 rounded-lg text-center shadow-lg">
                                            <span className="block text-[10px] font-bold uppercase">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                                            <span className="block text-xl font-bold leading-none">{new Date(event.date).getDate()}</span>
                                        </div>
                                    </div>

                                    {/* Event Info */}
                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-serif text-xl text-white font-semibold">{event.name}</h3>
                                            </div>
                                            <p className="text-sm text-brandGold mb-2">📍 {event.location}</p>
                                            <p className="text-xs text-gray-500 mb-4">{event.type}</p>
                                        </div>
                                        
                                        <div className="flex justify-between items-center pt-4 border-t border-brandGold/20 mt-4">
                                            <div className="text-sm text-gray-500">From <span className="text-xl font-bold text-brandGoldLight">${event.price}</span></div>
                                            
                                            {/* UPDATED: Link to Event Details */}
                                            <Link to={`/events/${event._id}`} className="border border-brandGold text-brandGold px-4 py-2 rounded-md text-xs font-semibold hover:bg-brandGold hover:text-brandNavy transition">
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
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
