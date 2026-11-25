import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import HotelCard from '../components/HotelCard';
import fallbackEventImage from '../assets/hero-slide-3.png';

const heroImages = import.meta.glob(
    '../assets/hero-slide-*.{avif,gif,jpg,jpeg,png,webp}',
    { eager: true, query: '?url', import: 'default' }
);

const heroSlidesCopy = [
    { eyebrow: 'A MORE PERSONAL WAY TO GET AWAY', title: ['Somewhere', 'wonderful awaits.'], intro: 'Find the stay that feels like you. Thoughtful hotels, memorable moments, and a little more room to breathe.', caption: 'YOUR NEXT CHAPTER STARTS HERE' },
    { eyebrow: 'TAKE THE SCENIC ROUTE', title: ['A slower', 'kind of escape.'], intro: 'Trade the everyday for somewhere peaceful, with thoughtful details and time to truly unwind.', caption: 'A LITTLE MORE ROOM TO BREATHE' },
    { eyebrow: 'FIND YOUR OWN LITTLE PARADISE', title: ['Make room', 'for wonder.'], intro: 'From sunlit coastlines to tucked-away hideaways, your next favorite place is waiting to be found.', caption: 'GO A LITTLE FURTHER' },
    { eyebrow: 'YOUR NEXT CHAPTER STARTS HERE', title: ['The best days', 'begin somewhere.'], intro: 'Make new memories in a stay that feels like it was made just for you.', caption: 'STAY FOR THE MOMENTS' },
];

const heroSlides = Object.entries(heroImages)
    .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath, undefined, { numeric: true }))
    .slice(0, heroSlidesCopy.length)
    .map(([path, image], index) => ({ ...heroSlidesCopy[index], image, key: path }));

const Home = () => {
    const [hotels, setHotels] = useState([]);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeHeroSlide, setActiveHeroSlide] = useState(0);
    const currentHeroSlide = heroSlides[activeHeroSlide];

    useEffect(() => {
        if (heroSlides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return undefined;
        }
        const timer = window.setInterval(() => {
            setActiveHeroSlide(index => (index + 1) % heroSlides.length);
        }, 6000);
        return () => window.clearInterval(timer);
    }, [activeHeroSlide]);

    const showHeroSlide = direction => {
        setActiveHeroSlide(index => (index + direction + heroSlides.length) % heroSlides.length);
    };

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
        <div className="home-page">
            {/* HERO SECTION */}
            <header className="home-hero">
                <div
                    key={currentHeroSlide.key}
                    className="home-hero__image"
                    style={{ backgroundImage: `url("${currentHeroSlide.image}")` }}
                    aria-hidden="true"
                />
                <div className="home-hero__overlay" />
                <div className="home-hero__content">
                    <p className="eyebrow home-hero__eyebrow">{currentHeroSlide.eyebrow}</p>
                    <h1 aria-live="polite">
                        {currentHeroSlide.title.map((line, index) => (
                            <span key={line}>{index > 0 && <br />}{line}</span>
                        ))}
                    </h1>
                    <p className="home-hero__intro">{currentHeroSlide.intro}</p>
                    <Link to="/hotels" className="home-button home-button--light">
                        Explore our stays <span aria-hidden="true">↗</span>
                    </Link>
                </div>
                <p className="home-hero__caption">{currentHeroSlide.caption}</p>
                {heroSlides.length > 1 && (
                    <div className="home-hero__controls" aria-label="Hero slides">
                        <button type="button" className="home-hero__arrow" onClick={() => showHeroSlide(-1)} aria-label="Previous slide">←</button>
                        <div className="home-hero__dots" aria-label="Choose a slide">
                            {heroSlides.map((slide, index) => (
                                <button
                                    type="button"
                                    key={slide.key}
                                    className={`home-hero__dot${index === activeHeroSlide ? ' is-active' : ''}`}
                                    onClick={() => setActiveHeroSlide(index)}
                                    aria-label={`Show slide ${index + 1}`}
                                    aria-current={index === activeHeroSlide ? 'true' : undefined}
                                />
                            ))}
                        </div>
                        <span className="home-hero__count">{String(activeHeroSlide + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}</span>
                        <button type="button" className="home-hero__arrow" onClick={() => showHeroSlide(1)} aria-label="Next slide">→</button>
                    </div>
                )}
            </header>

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
                                        <img
                                            src={event.image || fallbackEventImage}
                                            alt={event.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            loading="lazy"
                                            onError={(e) => { e.currentTarget.src = fallbackEventImage; }}
                                        />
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
                                            
                                            {/* Link to Event Details */}
                                            <Link to={`/events/${event._id}`} className="border border-brandGold text-brandGold px-4 py-2 rounded-md text-xs font-semibold hover:bg-brandGold hover:text-brandNavy transition">
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
};

export default Home;