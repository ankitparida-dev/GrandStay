import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token, user } = useContext(AuthContext);
    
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
            // 1. Create the Razorpay Order
            const { data } = await axios.post('/api/tickets/razorpay/order', 
                { eventId: id, quantity },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // 2. Configure Razorpay Popup
            const options = {
                key: data.key_id,
                amount: data.amount,
                currency: data.currency,
                name: "GrandStay Events",
                description: `Tickets for ${event.name}`,
                order_id: data.order_id,
                handler: async function (response) {
                    try {
                        // 3. Verify Payment and Create Ticket
                        const verifyRes = await axios.post('/api/tickets/razorpay/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            eventId: id,
                            quantity: quantity,
                            totalPrice: data.totalPrice
                        }, { headers: { Authorization: `Bearer ${token}` } });

                        if (verifyRes.data.success) {
                            setSuccessData(verifyRes.data.ticket);
                        }
                    } catch (err) {
                        alert("Payment verification failed.");
                    }
                },
                prefill: {
                    name: user?.name || "Guest",
                    email: user?.email || "guest@example.com",
                },
                theme: { color: "#c99e56" }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();

        } catch (err) {
            alert(err.response?.data?.message || "Booking failed");
        } finally {
            setBooking(false);
        }
    };

    if (loading) return <div className="bg-brandNavy min-h-screen text-brandGold text-center py-32 text-xl">Loading Event Details...</div>;
    if (!event) return <div className="bg-brandNavy min-h-screen text-white text-center py-32 text-xl">Event not found.</div>;

    return (
        <div className="bg-brandNavy min-h-screen py-12">
            <main className="max-w-5xl mx-auto px-4">
                <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-brandGold mb-6 flex items-center gap-2 transition">
                    &larr; Back to Events
                </button>

                <div className="bg-brandNavyLight border border-brandGold/20 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
                    <div className="md:w-1/2 h-64 md:h-auto">
                        <img src={event.image} alt={event.name} className="w-full h-full object-cover" />
                    </div>

                    <div className="p-8 md:w-1/2 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <h1 className="font-serif text-3xl text-white font-bold">{event.name}</h1>
                                <span className="bg-brandGold/10 text-brandGold text-xs font-bold px-3 py-1 rounded border border-brandGold/20">
                                    {event.type}
                                </span>
                            </div>
                            <p className="text-brandGold mb-2">📍 {event.location}</p>
                            <p className="text-gray-400 mb-6">📅 {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            
                            <p className="text-gray-300 leading-relaxed mb-8 border-t border-brandGold/20 pt-6">
                                {event.description || "Join us for this amazing event."}
                            </p>
                        </div>

                        {!successData ? (
                            <div className="border-t border-brandGold/20 pt-6">
                                <div className="text-3xl font-bold text-brandGoldLight mb-4">${event.price} <span className="text-sm font-normal text-gray-400">/ ticket</span></div>
                                
                                <div className="flex items-center gap-4 mb-4">
                                    <label className="text-white font-semibold">Quantity:</label>
                                    <input 
                                        type="number" 
                                        min="1" 
                                        max="10" 
                                        value={quantity} 
                                        onChange={(e) => setQuantity(Number(e.target.value))}
                                        className="w-20 bg-brandNavy border border-brandGold/30 text-white p-2 rounded-md text-center focus:outline-none focus:border-brandGold"
                                    />
                                    <span className="text-gray-400 text-sm">Total: ${event.price * quantity}</span>
                                </div>

                                <button 
                                    onClick={handleBook} 
                                    disabled={booking}
                                    className="w-full bg-gradient-to-r from-brandGoldDark to-brandGold text-brandNavy font-bold py-4 rounded-md hover:shadow-[0_0_20px_rgba(201,158,86,0.4)] transition-all disabled:opacity-50"
                                >
                                    {booking ? 'Processing...' : 'Book Ticket'}
                                </button>
                            </div>
                        ) : (
                            <div className="border-t border-brandGold/20 pt-6 text-center">
                                <div className="text-4xl mb-2">🎉</div>
                                <h3 className="text-2xl font-bold text-white mb-2">Booking Confirmed!</h3>
                                <p className="text-gray-400 mb-4">Your ticket code is:</p>
                                <div className="bg-brandNavy border border-brandGold p-3 rounded-md inline-block mb-4">
                                    <span className="font-mono text-xl text-brandGold tracking-widest">{successData.ticketCode}</span>
                                </div>
                                <p className="text-xs text-gray-500 mb-6">Show this code at the entrance.</p>
                                <button onClick={() => navigate('/my-tickets')} className="bg-brandGold text-brandNavy px-6 py-2 rounded font-bold hover:bg-brandGoldLight transition">
                                    View My Tickets
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default EventDetails;