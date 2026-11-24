import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import HotelCard from '../components/HotelCard';

// Fallback hero image if you don't have local assets
const fallbackHeroImage = "https://images.unsplash.com/photo-1542314831-c6a4d1424e81?q=80&w=1920&auto=format&fit=crop";

const heroSlidesCopy = [
    { eyebrow: 'A MORE PERSONAL WAY TO GET AWAY', title: 'Somewhere wonderful awaits.', intro: 'Find the stay that feels like you. Thoughtful hotels, memorable moments, and a little more room to breathe.', caption: 'YOUR NEXT CHAPTER STARTS HERE' },
    { eyebrow: 'TAKE THE SCENIC ROUTE', title: 'A slower kind of escape.', intro: 'Trade the everyday for somewhere peaceful, with thoughtful details and time to truly unwind.', caption: 'A LITTLE MORE ROOM TO BREATHE' },
    { eyebrow: 'FIND YOUR OWN LITTLE PARADISE', title: 'Make room for wonder.', intro: 'From sunlit coastlines to tucked-away hideaways, your next favorite place is waiting to be found.', caption: 'GO A LITTLE FURTHER' },
];

const Home = () => {
    const [hotels, setHotels] = useState([]);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeHeroSlide, setActiveHeroSlide] = useState(0);
    
    const currentHeroSlide = heroSlidesCopy[activeHeroSlide];

    // Auto-slide effect
    useEffect(() => {
        const timer = window.setInterval(() => {
            setActiveHeroSlide((index) => (index + 1) % heroSlidesCopy.length);
        }, 6000);
        return () => window.clearInterval(timer);
    }, [activeHeroSlide]);

    const showHeroSlide = (direction) => {
        setActiveHeroSlide((index) => (index + direction + heroSlidesCopy.length) % heroSlidesCopy.length);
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
                    key={activeHeroSlide}
                    className="home-hero__image"
                    style={{ backgroundImage: `url("${fallbackHeroImage}")` }}
                    aria-hidden="true"
                />
                <div className="home-hero__overlay" />
                
                <div className="home-hero__content">
                    <p className="eyebrow home-hero__eyebrow">{currentHeroSlide.eyebrow}</p>
                    <h1 aria-live="polite">
                        {currentHeroSlide.title}
                    </h1>
                    <p className="home-hero__intro">{currentHeroSlide.intro}</p>
                    
                    <div className="flex gap-4 mt-8">
                        <Link to="/hotels" className="home-button home-button--light">
                            Explore our stays <span aria-hidden="true">↗</span>
                        </Link>
                        <Link to="/events" className="home-button home-button--dark">
                            Discover events
                        </Link>
                    </div>
                </div>

                <p className="home-hero__caption">{currentHeroSlide.caption}</p>
                
                {heroSlidesCopy.length > 1 && (
                    <div className="home-hero__controls" aria-label="Hero slides">
                        <button type="button" className="home-hero__arrow" onClick={() => showHeroSlide(-1)} aria-label="Previous slide">←</button>
                        <div className="home-hero__dots" aria-label="Choose a slide">
                            {heroSlidesCopy.map((_, index) => (
                                <button
                                    type="button"
                                    key={index}
                                    className={`home-hero__dot${index === activeHeroSlide ? ' is-active' : ''}`}
                                    onClick={() => setActiveHeroSlide(index)}
                                    aria-label={`Show slide ${index + 1}`}
                                />
                            ))}
                        </div>
                        <span className="home-hero__count">
                            {String(activeHeroSlide + 1).padStart(2, '0')} / {String(heroSlidesCopy.length).padStart(2, '0')}
                        </span>
                        <button type="button" className="home-hero__arrow" onClick={() => showHeroSlide(1)} aria-label="Next slide">→</button>
                    </div>
                )}
            </header>

            <main className="home-section">
                
                {/* FEATURED HOTELS SECTION */}
                <section className="mb-24">
                    <div className="home-section__heading">
                        <div>
                            <p className="eyebrow">CURATED FOR YOU</p>
                            <h2>Find Your Perfect Stay</h2>
                        </div>
                        <Link to="/hotels" className="home-text-link">
                            View All Hotels &rarr;
                        </Link>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--accent-color)]"></div></div>
                    ) : (
                        <div className="home-stays__grid">
                            {hotels.map(hotel => <HotelCard key={hotel._id} hotel={hotel} />)}
                        </div>
                    )}
                </section>

                {/* UPCOMING EVENTS SECTION */}
                <section className="home-events">
                    <div className="home-section__heading">
                        <div>
                            <p className="eyebrow">DISCOVER</p>
                            <h2>Plan Your Special Moments</h2>
                        </div>
                        <Link to="/events" className="home-text-link">
                            View All Events &rarr;
                        </Link>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--accent-color)]"></div></div>
                    ) : events.length === 0 ? (
                        <p className="text-[var(--text-muted)] text-center py-10">No upcoming events found.</p>
                    ) : (
                        <div className="home-events__grid">
                            {events.map(event => (
                                <Link to={`/events/${event._id}`} key={event._id} className="home-event group">
                                    <img src={event.image} alt={event.name} loading="lazy" />
                                    
                                    {/* Date Badge */}
                                    <div className="absolute top-4 left-4 z-10 bg-[var(--surface)] text-[var(--text-primary)] px-3 py-2 rounded-lg text-center shadow-lg border border-[var(--line-color)]">
                                        <span className="block text-[10px] font-bold uppercase tracking-widest text-[var(--accent-color)]">
                                            {new Date(event.date).toLocaleString('default', { month: 'short' })}
                                        </span>
                                        <span className="block text-xl font-bold leading-none">
                                            {new Date(event.date).getDate()}
                                        </span>
                                    </div>

                                    {/* Info */}
                                    <div className="home-event__details">
                                        <p className="eyebrow">{event.type}</p>
                                        <h3>{event.name}</h3>
                                        <span>📍 {event.location} • From ${event.price}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
};

export default Home;
