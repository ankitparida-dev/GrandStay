import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const MyBookings = () => {
    const { user, token } = useContext(AuthContext);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!token) {
            setLoading(false);
            return;
        }

        axios.get('/api/bookings', {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(response => {
                setBookings(response.data.bookings);
                setError('');
            })
            .catch(fetchError => {
                console.error('Error fetching bookings', fetchError);
                setError(fetchError.response?.data?.message || 'Unable to load your bookings. Please try again.');
            })
            .finally(() => setLoading(false));
    }, [token]);

    if (!user || !token) {
        return (
            <main className="bookings-page">
                <section className="bookings-empty">
                    <p className="eyebrow">YOUR GRANDSTAY</p>
                    <h1>Sign in to see your stays.</h1>
                    <p>Your confirmed reservations will be waiting here.</p>
                    <Link to="/auth" className="home-button home-button--dark">Sign in</Link>
                </section>
            </main>
        );
    }

    return (
        <main className="bookings-page">
            <header className="bookings-heading">
                <p className="eyebrow">YOUR GRANDSTAY</p>
                <h1>Your upcoming stays.</h1>
                <p>All the details for the places you have booked.</p>
            </header>

            {loading ? (
                <p className="bookings-message" role="status">Loading your stays…</p>
            ) : error ? (
                <p className="bookings-message bookings-message--error" role="alert">{error}</p>
            ) : bookings.length === 0 ? (
                <section className="bookings-empty">
                    <h2>Nothing booked just yet.</h2>
                    <p>Your next favorite place is only a little exploring away.</p>
                    <Link to="/hotels" className="home-button home-button--dark">
                        Explore stays <span aria-hidden="true">→</span>
                    </Link>
                </section>
            ) : (
                <div className="bookings-list">
                    {bookings.map(booking => (
                        <article className="booking-card" key={booking.id}>
                            {booking.hotel?.image && (
                                <img
                                    className="booking-card__image"
                                    src={booking.hotel.image}
                                    alt={booking.hotel.name}
                                />
                            )}
                            <div className="booking-card__details">
                                <p className="eyebrow">CONFIRMED STAY</p>
                                <h2>{booking.hotel?.name || 'Hotel details unavailable'}</h2>
                                {booking.hotel?.location && (
                                    <p className="booking-card__location">{booking.hotel.location}</p>
                                )}
                                <p className="booking-card__dates">
                                    <span>CHECK IN</span>
                                    <time dateTime={booking.checkIn}>{booking.checkIn}</time>
                                    <span>CHECK OUT</span>
                                    <time dateTime={booking.checkOut}>{booking.checkOut}</time>
                                </p>
                            </div>
                            {booking.hotel && (
                                <Link
                                    to={`/details/${booking.hotel.id}`}
                                    className="home-text-link"
                                >
                                    View stay <span aria-hidden="true">↗</span>
                                </Link>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
};

export default MyBookings;
