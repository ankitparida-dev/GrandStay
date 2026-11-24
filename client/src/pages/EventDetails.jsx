import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useContext(AuthContext);
    
    const [event, setEvent] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [successData, setSuccessData] = useState(null);

    useEffect(() => {
        axios.get(`/api/events/${id}`)
            .then(res => { setEvent(res.data); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, [id]);

    const handleBook = async () => {
        if (!token) return navigate('/auth');
        setBooking(true);

        try {
            const response = await axios.post('/api/tickets', 
                { eventId: id, quantity },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSuccessData(response.data.ticket);
        } catch (err) {
            alert(err.response?.data?.message || "Booking failed");
        } finally {
            setBooking(false);
        }
    };

    if (loading) {
        return (
            <div className="hotel-details-state">
                <div className="hotel-details-state__spinner"></div>
                Loading Event Details...
            </div>
        );
    }
    if (!event) return <div className="hotel-details-state">Event not found.</div>;

    return (
        <div className="hotel-details-page">
            <main className="hotel-details-layout">
                
                {/* LEFT: Event Info (Using existing styles) */}
                <div className="hotel-details-content">
                    <div className="hotel-details-hero">
                        <img src={event.image} alt={event.name} />
                        <div className="hotel-details-hero__shade"></div>
                        <div className="hotel-details-hero__content">
                            <span className="hotel-details-eyebrow">{event.type}</span>
                            <h1>{event.name}</h1>
                            <p>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                                {event.location}
                            </p>
                        </div>
                    </div>

                    <div className="hotel-details-about">
                        <span className="hotel-details-eyebrow">EVENT DETAILS</span>
                        <h2>About this event</h2>
                        <p>{event.description || "Join us for this amazing event."}</p>
                        <p style={{ marginTop: '15px', fontWeight: 'bold' }}>
                            Date: {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                </div>

                {/* RIGHT: Booking Widget (Using existing sticky card styles) */}
                <aside className="hotel-booking-card">
                    <div className="hotel-booking-card__header">
                        <span className="hotel-details-eyebrow">TICKETS</span>
                        <h2>Book Your Spot</h2>
                        <p>Secure your tickets before they sell out.</p>
                    </div>

                    <div className="hotel-booking-card__rate">
                        <span>${event.price}</span>
                        <small>/ ticket</small>
                    </div>

                    {!successData ? (
                        <div className="hotel-booking-form">
                            <label>
                                Quantity
                                <input 
                                    type="number" 
                                    min="1" 
                                    max="10" 
                                    value={quantity} 
                                    onChange={(e) => setQuantity(Number(e.target.value))}
                                />
                            </label>
                            
                            <div className="hotel-booking-summary">
                                <div>
                                    <span>Subtotal</span>
                                    <span>${event.price * quantity}</span>
                                </div>
                                <div className="hotel-booking-summary__total">
                                    <strong>Total</strong>
                                    <strong>${event.price * quantity}</strong>
                                </div>
                            </div>

                            <button 
                                onClick={handleBook} 
                                disabled={booking}
                                className="hotel-booking-submit"
                            >
                                {booking ? 'Processing...' : 'Book Tickets'} <span>&rarr;</span>
                            </button>
                        </div>
                    ) : (
                        <div className="hotel-booking-held">
                            <div className="hotel-booking-held__status">
                                <span className="hotel-booking-held__dot"></span>
                                Booking Confirmed!
                            </div>
                            
                            <p className="hotel-booking-held__hint" style={{ marginTop: '20px' }}>Your ticket code:</p>
                            <div style={{ background: 'var(--page-bg)', padding: '15px', borderRadius: '8px', border: '1px dashed var(--accent-color)' }}>
                                <span style={{ fontFamily: 'monospace', fontSize: '20px', letterSpacing: '2px', color: 'var(--accent-color)' }}>
                                    {successData.ticketCode}
                                </span>
                            </div>
                            
                            <p className="hotel-booking-held__hint">Show this code at the entrance.</p>
                            
                            <button onClick={() => navigate('/my-tickets')} className="hotel-booking-submit" style={{ marginTop: '15px' }}>
                                View My Tickets
                            </button>
                        </div>
                    )}
                </aside>
            </main>
        </div>
    );
};

export default EventDetails;