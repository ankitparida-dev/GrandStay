import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const getLocalDate = () => {
    const date = new Date();
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 10);
};

const getStayNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const start = Date.parse(`${checkIn}T00:00:00Z`);
    const end = Date.parse(`${checkOut}T00:00:00Z`);
    return end > start ? (end - start) / 86400000 : 0;
};

const Details = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token, user } = useContext(AuthContext);
    
    const [hotel, setHotel] = useState(null);
    const [dates, setDates] = useState({ checkIn: '', checkOut: '' });
    const [loading, setLoading] = useState(true);
    const [holdData, setHoldData] = useState(null);
    const [timeLeft, setTimeLeft] = useState(600);
    const [holdLoading, setHoldLoading] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [bookingError, setBookingError] = useState('');
    const today = getLocalDate();
    const stayNights = getStayNights(dates.checkIn, dates.checkOut);
    const checkInDay = dates.checkIn
        ? new Date(`${dates.checkIn}T00:00:00Z`).getUTCDay()
        : -1;
    const estimatedTotal = hotel && stayNights
        ? Number(hotel.price) * stayNights * ([5, 6].includes(checkInDay) ? 1.2 : 1)
        : 0;

    // Review State
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
    const [reviewMessage, setReviewMessage] = useState('');
    const [reviewLoading, setReviewLoading] = useState(false);

    useEffect(() => {
        axios.get(`/api/hotels/${id}`)
            .then(res => { setHotel(res.data); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });

        axios.get(`/api/reviews/${id}`)
            .then(res => setReviews(res.data))
            .catch(err => console.error(err));
    }, [id]);

    // Scroll to Booking Widget
    useEffect(() => {
        if (!hotel || window.location.hash !== '#booking') return;
        document.getElementById('booking-widget')?.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }, [hotel]);

    // Scroll to Reviews Section
    useEffect(() => {
        if (!hotel || window.location.hash !== '#reviews') return;
        setTimeout(() => {
            document.getElementById('reviews-section')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 100);
    }, [hotel]);

    // Countdown Timer
    useEffect(() => {
        if (!holdData) return;
        const timer = setInterval(() => {
            setTimeLeft(current => Math.max(current - 1, 0));
        }, 1000);
        const expiry = setTimeout(() => {
            setBookingError('Your room hold expired. Choose dates to check availability again.');
            setHoldData(null);
        }, 600000);
        return () => {
            clearInterval(timer);
            clearTimeout(expiry);
        };
    }, [holdData]);

    const handleHold = async (e) => {
        e.preventDefault();
        if (!token) return navigate('/auth');
        if (stayNights < 1) {
            setBookingError('Choose a check-out date after your check-in date.');
            return;
        }

        setHoldLoading(true);
        setBookingError('');
        try {
            const response = await axios.post('/api/bookings/hold', 
                { hotelId: id, ...dates },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setHoldData(response.data.booking);
            setTimeLeft(600); 
        } catch (err) {
            setBookingError(err.response?.data?.message || 'Unable to check availability. Please try again.');
        } finally {
            setHoldLoading(false);
        }
    };

    const handleConfirm = async () => {
        setConfirmLoading(true);
        setBookingError('');
        
        try {
            // 1. Create Order
            const { data } = await axios.post('/api/bookings/razorpay/order', 
                { bookingId: holdData._id },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // 2. Open Razorpay Popup
            const options = {
                key: data.key_id, 
                amount: data.amount, 
                currency: data.currency,
                name: "GrandStay",
                description: "Hotel Booking Payment",
                order_id: data.order_id,
                handler: async function (response) {
                    console.log("Payment Success. Verifying signature...");
                    try {
                        // 3. Verify Payment
                        const verifyRes = await axios.post('/api/bookings/razorpay/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            bookingId: holdData._id
                        }, { headers: { Authorization: `Bearer ${token}` } });

                        console.log("Verification Response:", verifyRes.data);

                        if (verifyRes.data.success) {
                            alert("Payment Successful! Booking Confirmed.");
                            navigate('/my-bookings');
                        }
                    } catch (err) {
                        console.error("Verification failed:", err);
                        setBookingError("Payment verification failed. Please contact support.");
                    }
                },
                prefill: {
                    name: user?.name || "Guest User",
                    email: user?.email || "guest@example.com",
                },
                theme: { color: "#c99e56" }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response){
                console.error("Payment Failed:", response.error);
                setBookingError("Payment failed. Please try again.");
            });
            rzp.open();

        } catch (err) {
            setBookingError(err.response?.data?.message || 'Unable to initialize payment.');
        } finally {
            setConfirmLoading(false);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (newReview.rating < 1) {
            setReviewMessage('Choose a star rating before submitting.');
            return;
        }
        setReviewLoading(true);
        setReviewMessage('');

        try {
            const response = await axios.post('/api/reviews', 
                { hotelId: id, ...newReview },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setReviewMessage("Review added successfully!");
            setReviews([response.data.review, ...reviews]);
            setNewReview({ rating: 0, comment: '' });
        } catch (err) {
            setReviewMessage(err.response?.data?.message || "Failed to add review");
        } finally {
            setReviewLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="hotel-details-state" role="status">
                <span className="hotel-details-state__spinner" />
                Loading your stay...
            </div>
        );
    }

    if (!hotel) {
        return <div className="hotel-details-state">Hotel not found.</div>;
    }

    return (
        <div className="hotel-details-page">
            <main className="hotel-details-layout">
                <div className="hotel-details-content">
                    <section className="hotel-details-hero">
                        <img src={hotel.image} alt={hotel.name} />
                        <div className="hotel-details-hero__shade" />
                        <div className="hotel-details-hero__content">
                            <span className="hotel-details-eyebrow">YOUR NEXT GRAND ESCAPE</span>
                            <h1>{hotel.name}</h1>
                            <p>
                                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5Z" />
                                </svg>
                                {hotel.location}
                            </p>
                        </div>
                    </section>

                    <section className="hotel-details-about">
                        <span className="hotel-details-eyebrow">THE EXPERIENCE</span>
                        <h2>A stay to look forward to</h2>
                        <p>{hotel.description || 'Settle in, unwind, and enjoy a stay thoughtfully chosen for your next getaway.'}</p>
                    </section>

                    <section className="hotel-details-amenities">
                        <div className="hotel-details-section-heading">
                            <div>
                                <span className="hotel-details-eyebrow">MADE FOR YOUR COMFORT</span>
                                <h2>Stay essentials</h2>
                            </div>
                            <span className="hotel-details-amenities__count">
                                {hotel.amenities?.length || 0} amenities
                            </span>
                        </div>
                        {hotel.amenities?.length ? (
                            <div className="hotel-details-amenities__list">
                                {hotel.amenities.map((amenity, index) => (
                                    <span key={`${amenity}-${index}`}>{amenity}</span>
                                ))}
                            </div>
                        ) : (
                            <p className="hotel-details-muted">Contact us for details about this stay.</p>
                        )}
                    </section>

                    <section id="reviews-section" className="hotel-details-reviews">
                        <div className="hotel-details-section-heading">
                            <div>
                                <span className="hotel-details-eyebrow">NOTES FROM OUR GUESTS</span>
                                <h2>Guest reviews</h2>
                            </div>
                            <span className="hotel-details-amenities__count">
                                {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                            </span>
                        </div>

                        <form onSubmit={handleReviewSubmit} className="hotel-review-form">
                            <h3>Share your experience</h3>
                            {reviewMessage && (
                                <p className={`hotel-review-form__message ${reviewMessage.includes('success') ? 'is-success' : 'is-error'}`}>
                                    {reviewMessage}
                                </p>
                            )}
                            <div className="hotel-review-form__controls">
                                <span id="review-rating-label">Your rating</span>
                                <div className="hotel-review-stars" role="group" aria-labelledby="review-rating-label">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button
                                            key={star}
                                            type="button"
                                            className={star <= newReview.rating ? 'is-selected' : ''}
                                            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                                            aria-pressed={newReview.rating === star}
                                            onClick={() => {
                                                setNewReview(current => ({ ...current, rating: star }));
                                                setReviewMessage('');
                                            }}
                                        >
                                            {star <= newReview.rating ? '★' : '☆'}
                                        </button>
                                    ))}
                                </div>
                                <span className="hotel-review-stars__hint" aria-live="polite">
                                    {newReview.rating ? `${newReview.rating} out of 5` : 'Select a rating'}
                                </span>
                            </div>
                            <label className="hotel-review-form__comment">
                                <span>Your review</span>
                                <textarea
                                    placeholder="What made your stay memorable?"
                                    value={newReview.comment}
                                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                    rows="4"
                                    required
                                />
                            </label>
                            <button type="submit" disabled={reviewLoading || newReview.rating === 0}>
                                {reviewLoading ? 'Submitting review…' : 'Submit review'}
                            </button>
                        </form>

                        <div className="hotel-review-list">
                            {reviews.length === 0 ? (
                                <p className="hotel-details-muted">No reviews yet. Be the first to share your stay.</p>
                            ) : reviews.map(review => (
                                <article key={review._id} className="hotel-review">
                                    <div className="hotel-review__topline">
                                        <span className="hotel-review__guest">{review.userId?.name || 'Anonymous guest'}</span>
                                        <span className="hotel-review__stars" aria-label={`${review.rating} out of 5 stars`}>
                                            {'★'.repeat(review.rating)}
                                        </span>
                                    </div>
                                    <p>{review.comment}</p>
                                    <time>{new Date(review.createdAt).toLocaleDateString()}</time>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>

                <aside id="booking-widget" className="hotel-booking-card">
                    <div className="hotel-booking-card__header">
                        <span className="hotel-details-eyebrow">MAKE IT YOURS</span>
                        <h2>Book your stay</h2>
                        <p>Choose your dates and we’ll take care of the rest.</p>
                    </div>
                    <div className="hotel-booking-card__rate">
                        <span>${hotel.price}</span>
                        <small>per night</small>
                    </div>

                    {!holdData ? (
                        <form onSubmit={handleHold} noValidate className="hotel-booking-form">
                            <label>
                                <span>Check-in</span>
                                <input
                                    type="date"
                                    required
                                    min={today}
                                    value={dates.checkIn}
                                    onChange={(e) => {
                                        const checkIn = e.target.value;
                                        setDates(current => ({
                                            checkIn,
                                            checkOut: current.checkOut > checkIn ? current.checkOut : ''
                                        }));
                                        setBookingError('');
                                    }}
                                />
                            </label>
                            <label>
                                <span>Check-out</span>
                                <input
                                    type="date"
                                    required
                                    min={dates.checkIn || today}
                                    value={dates.checkOut}
                                    onChange={(e) => {
                                        setDates(current => ({ ...current, checkOut: e.target.value }));
                                        setBookingError('');
                                    }}
                                />
                            </label>

                            {stayNights > 0 && (
                                <div className="hotel-booking-summary">
                                    <div>
                                        <span>{stayNights} {stayNights === 1 ? 'night' : 'nights'} × ${hotel.price}</span>
                                        <span>${(Number(hotel.price) * stayNights).toFixed(2)}</span>
                                    </div>
                                    {[5, 6].includes(checkInDay) && (
                                        <p>Includes a 20% weekend check-in surcharge.</p>
                                    )}
                                    <div className="hotel-booking-summary__total">
                                        <strong>Estimated total</strong>
                                        <strong>${estimatedTotal.toFixed(2)}</strong>
                                    </div>
                                </div>
                            )}

                            {bookingError && <p role="alert" className="hotel-booking-error">{bookingError}</p>}
                            <button
                                type="submit"
                                disabled={!dates.checkIn || !dates.checkOut || stayNights < 1 || holdLoading}
                                className="hotel-booking-submit"
                            >
                                {holdLoading ? 'Checking availability…' : 'Check availability'}
                                {!holdLoading && <span aria-hidden="true">→</span>}
                            </button>
                            <p className="hotel-booking-form__note">Your dates are only held after availability is confirmed.</p>
                        </form>
                    ) : (
                        <div className="hotel-booking-held">
                            <div className="hotel-booking-held__status">
                                <span className="hotel-booking-held__dot" />
                                <span>Room held for you</span>
                            </div>
                            <p className="hotel-booking-held__timer">
                                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                            </p>
                            <p className="hotel-booking-held__hint">Complete your booking before the hold expires.</p>
                            <div className="hotel-booking-held__summary">
                                <span>{new Date(holdData.checkIn).toLocaleDateString()} – {new Date(holdData.checkOut).toLocaleDateString()}</span>
                                <strong>Total <span>${Number(holdData.totalPrice).toFixed(2)}</span></strong>
                            </div>
                            {bookingError && <p role="alert" className="hotel-booking-error">{bookingError}</p>}
                            <button
                                onClick={handleConfirm}
                                disabled={confirmLoading}
                                className="hotel-booking-submit"
                            >
                                {confirmLoading ? 'Initiating Payment…' : 'Confirm & pay'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setHoldData(null);
                                    setBookingError('');
                                }}
                                className="hotel-booking-cancel"
                            >
                                Cancel hold
                            </button>
                        </div>
                    )}
                </aside>
            </main>
        </div>
    );
};

export default Details;