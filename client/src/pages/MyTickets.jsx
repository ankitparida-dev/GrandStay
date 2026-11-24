import { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const MyTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!token) return navigate('/auth');
        axios.get('/api/tickets/my-tickets', { headers: { Authorization: `Bearer ${token}` } })
            .then(res => { setTickets(res.data); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, [token, navigate]);

    if (loading) {
        return (
            <div className="hotel-details-state">
                <div className="hotel-details-state__spinner"></div>
                Loading Tickets...
            </div>
        );
    }

    return (
        <div className="bookings-page">
            <div className="bookings-heading">
                <span className="eyebrow">YOUR EVENTS</span>
                <h1>My Event Tickets</h1>
                <p>Present these digital tickets at the entrance.</p>
            </div>

            {tickets.length === 0 ? (
                <div className="bookings-empty">
                    <h2>No tickets yet</h2>
                    <p>You haven't booked any event tickets.</p>
                    <Link to="/events" className="home-button home-button--dark">
                        Explore Events
                    </Link>
                </div>
            ) : (
                <div className="bookings-list">
                    {tickets.map(ticket => (
                        <article key={ticket._id} className="booking-card">
                            <div className="booking-card__image-wrap">
                                <img 
                                    src={ticket.eventId?.image || 'https://images.unsplash.com/photo-1511578314322-379afb476865'} 
                                    alt={ticket.eventId?.name} 
                                    className="booking-card__image" 
                                />
                                <span className="booking-card__status booking-card__status--confirmed">CONFIRMED</span>
                            </div>
                            
                            <div className="booking-card__details">
                                <h2>{ticket.eventId?.name || 'Event Removed'}</h2>
                                <p className="booking-card__subtitle">E-TICKET</p>
                                <div className="booking-card__divider"></div>
                                
                                <p className="booking-card__location">
                                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                                    {ticket.eventId?.location || 'Unknown Location'}
                                </p>
                                
                                <div className="booking-card__meta">
                                    <div>
                                        <span>TICKET CODE</span>
                                        <time style={{ fontFamily: 'monospace', color: 'var(--accent-color)', fontWeight: 'bold' }}>
                                            {ticket.ticketCode}
                                        </time>
                                    </div>
                                    <div>
                                        <span>QUANTITY</span>
                                        <time>{ticket.quantity} Tickets</time>
                                    </div>
                                    <div>
                                        <span>BOOKED ON</span>
                                        <time>{new Date(ticket.createdAt).toLocaleDateString()}</time>
                                    </div>
                                </div>

                                <div className="booking-card__price-row">
                                    <div className="booking-card__price">
                                        <span>${ticket.totalPrice}</span>
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyTickets;