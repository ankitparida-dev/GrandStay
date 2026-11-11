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
    const [hotelError, setHotelError] = useState('');
    const [activeHeroSlide, setActiveHeroSlide] = useState(0);
    const currentHeroSlide = displayedHeroSlides[activeHeroSlide];

    useEffect(() => {
        if (
            displayedHeroSlides.length < 2
            || window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return undefined;
        }

        const timer = window.setInterval(() => {
            setActiveHeroSlide(index => (index + 1) % displayedHeroSlides.length);
        }, 6000);

        return () => window.clearInterval(timer);
    }, [activeHeroSlide]);

    const showHeroSlide = direction => {
        setActiveHeroSlide(index => (
            (index + direction + displayedHeroSlides.length) % displayedHeroSlides.length
        ));
    };

    useEffect(() => {
        axios.get('/api/hotels?limit=3')
            .then(res => {
                const responseHotels = Array.isArray(res.data) ? res.data : res.data?.hotels;
                if (Array.isArray(responseHotels)) {
                    setHotels(responseHotels.slice(0, 3));
                } else {
                    setHotelError('The hotel service returned an unexpected response.');
                }
            })
            .catch(err => {
                console.error('Error fetching hotels', err);
                setHotelError('We couldn’t load stays right now. Please try again in a moment.');
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    return (
        <div className="home-page">
            <header className="home-hero">
                <div
                    key={currentHeroSlide.key}
                    className="home-hero__image"
                    style={{ backgroundImage: currentHeroSlide.image ? `url("${currentHeroSlide.image}")` : undefined }}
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
                {displayedHeroSlides.length > 1 && (
                    <div className="home-hero__controls" aria-label="Hero slides">
                        <button
                            type="button"
                            className="home-hero__arrow"
                            onClick={() => showHeroSlide(-1)}
                            aria-label="Previous slide"
                        >
                            ←
                        </button>
                        <div className="home-hero__dots" aria-label="Choose a slide">
                            {displayedHeroSlides.map((slide, index) => (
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
                        <span className="home-hero__count">
                            {String(activeHeroSlide + 1).padStart(2, '0')} / {String(displayedHeroSlides.length).padStart(2, '0')}
                        </span>
                        <button
                            type="button"
                            className="home-hero__arrow"
                            onClick={() => showHeroSlide(1)}
                            aria-label="Next slide"
                        >
                            →
                        </button>
                    </div>
                )}
            </header>

            <main>
                <section className="home-search" aria-label="Find a hotel">
                    <div className="home-search__heading">
                        <span className="eyebrow">MAKE YOURSELF AT HOME</span>
                        <h2>Where to next?</h2>
                    </div>
                    <form className="home-search__form" onSubmit={event => event.preventDefault()}>
                        <label>
                            <span>DESTINATION</span>
                            <input type="search" placeholder="City, hotel or destination" />
                        </label>
                        <label>
                            <span>CHECK IN</span>
                            <input type="date" aria-label="Check-in date" />
                        </label>
                        <label>
                            <span>CHECK OUT</span>
                            <input type="date" aria-label="Check-out date" />
                        </label>
                        <Link to="/hotels" className="home-button home-button--dark">
                            Find a stay <span aria-hidden="true">→</span>
                        </Link>
                    </form>
                </section>

                <section className="home-benefits" aria-label="The GrandStay difference">
                    <p className="eyebrow">THE GRANDSTAY DIFFERENCE</p>
                    <div className="home-benefits__grid">
                        {benefits.map(benefit => (
                            <article className="home-benefit" key={benefit.number}>
                                <span className="home-benefit__number">{benefit.number}</span>
                                <div>
                                    <h3>{benefit.title}</h3>
                                    <p>{benefit.detail}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="home-section home-stays">
                    <div className="home-section__heading">
                        <div>
                            <p className="eyebrow">A FEW PLACES TO BEGIN</p>
                            <h2>Stays worth staying for.</h2>
                        </div>
                        <Link to="/hotels" className="home-text-link">
                            Browse all stays <span aria-hidden="true">↗</span>
                        </Link>
                    </div>

                    {loading ? (
                        <p className="home-message" role="status">Finding a few lovely places…</p>
                    ) : hotelError ? (
                        <p className="home-message" role="alert">{hotelError}</p>
                    ) : hotels.length === 0 ? (
                        <p className="home-message">
                            No stays to show just yet. Please check back soon.
                        </p>
                    ) : (
                        <div className="home-stays__grid">
                            {hotels.map(hotel => (
                                <HotelCard key={hotel._id || hotel.id} hotel={hotel} />
                            ))}
                        </div>
                    )}
                </section>

                <section className="home-section home-events">
                    <div className="home-section__heading">
                        <div>
                            <p className="eyebrow">GATHER A LITTLE CLOSER</p>
                            <h2>For the moments that matter.</h2>
                        </div>
                        <Link to="/hotels" className="home-text-link">
                            Find your venue <span aria-hidden="true">↗</span>
                        </Link>
                    </div>
                    <div className="home-events__grid">
                        {events.map((event, index) => (
                            <Link
                                to="/hotels"
                                className="home-event"
                                key={event.title}
                                aria-label={`${event.title}, ${event.location}`}
                            >
                                <img src={event.image} alt={event.alt} loading="lazy" />
                                <span className="home-event__index">0{index + 1}</span>
                                <div className="home-event__details">
                                    <p className="eyebrow">{event.type}</p>
                                    <h3>{event.title}</h3>
                                    <span>{event.location} <span aria-hidden="true">↗</span></span>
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
