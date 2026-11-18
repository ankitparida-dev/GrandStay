import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Details = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useContext(AuthContext);
    
    const [hotel, setHotel] = useState(null);
    const [dates, setDates] = useState({ checkIn: '', checkOut: '' });
    const [loading, setLoading] = useState(true);
    
    // Hold State
    const [holdData, setHoldData] = useState(null);
    const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

    // Review State
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [reviewMessage, setReviewMessage] = useState('');
    const [reviewLoading, setReviewLoading] = useState(false);

    useEffect(() => {
        // Fetch Hotel Details
        axios.get(`/api/hotels/${id}`)
            .then(res => { setHotel(res.data); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });

        // Fetch Reviews
        axios.get(`/api/reviews/${id}`)
            .then(res => setReviews(res.data))
            .catch(err => console.error(err));
    }, [id]);

    // Countdown Timer Logic
    useEffect(() => {
        if (!holdData) return;
        if (timeLeft === 0) {
            alert("Hold expired! Please try booking again.");
            setHoldData(null);
            return;
        }
        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [holdData, timeLeft]);

    const handleHold = async (e) => {
        e.preventDefault();
        if (!token) return navigate('/auth');

        try {
            const response = await axios.post('/api/bookings/hold', 
                { hotelId: id, ...dates },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setHoldData(response.data.booking);
            setTimeLeft(600); 
        } catch (err) {
            alert(err.response?.data?.message || "Booking failed");
        }
    };

    const handleConfirm = async () => {
        try {
            await axios.post(`/api/bookings/${holdData._id}/confirm`, {}, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Payment Successful! Booking Confirmed.");
            navigate('/my-bookings');
        } catch (err) {
            alert(err.response?.data?.message || "Confirmation failed");
        }
    };

    // Review Submit Handler
    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setReviewLoading(true);
        setReviewMessage('');

        try {
            const response = await axios.post('/api/reviews', 
                { hotelId: id, ...newReview },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setReviewMessage("Review added successfully!");
            setReviews([response.data.review, ...reviews]);
            setNewReview({ rating: 5, comment: '' });
        } catch (err) {
            setReviewMessage(err.response?.data?.message || "Failed to add review");
        } finally {
            setReviewLoading(false);
        }
    };

    if (loading) return <div className="bg-brandNavy min-h-screen text-brandGold text-center py-32 text-xl font-serif">Loading details...</div>;
    if (!hotel) return <div className="bg-brandNavy min-h-screen text-white text-center py-32 text-xl">Hotel not found.</div>;

    return (
        <div className="bg-brandNavy min-h-screen py-12 font-sans">
            <main className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-10">
                
                {/* LEFT: Hotel Info */}
                <div className="lg:col-span-2">
                    <img src={hotel.image} alt={hotel.name} className="w-full h-[500px] object-cover rounded-xl mb-8 shadow-2xl border border-brandGold/20" />
                    <h1 className="font-serif text-5xl text-white mb-4">{hotel.name}</h1>
                    <p className="text-gray-400 mb-6 flex items-center text-lg">
                        📍 {hotel.location}
                    </p>
                    <p className="text-gray-300 leading-relaxed mb-8">{hotel.description}</p>
                    
                    <h3 className="text-xl text-white font-semibold mb-4 border-b border-brandGold/20 pb-2">Amenities</h3>
                    <div className="flex gap-4 flex-wrap">
                        {hotel.amenities?.map((am, i) => (
                            <span key={i} className="bg-brandNavyLight border border-brandGold/30 text-brandGold px-4 py-2 rounded-full text-sm">{am}</span>
                        ))}
                    </div>
                </div>

                {/* RIGHT: Booking Widget */}
                <aside className="bg-brandNavyLight border border-brandGold/30 p-8 rounded-xl shadow-2xl h-fit sticky top-28">
                    <h3 className="font-serif text-3xl text-white mb-2">Book Your Stay</h3>
                    <div className="text-4xl font-bold text-brandGold mb-8">
                        ${hotel.price} <span className="text-sm font-normal text-gray-500">/ night</span>
                    </div>

                    {!holdData ? (
                        <form onSubmit={handleHold}>
                            <div className="mb-5">
                                <label className="block text-sm font-semibold text-gray-300 mb-2">Check-in</label>
                                <input type="date" required onChange={(e) => setDates({...dates, checkIn: e.target.value})} className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:outline-none focus:border-brandGold" />
                            </div>
                            <div className="mb-8">
                                <label className="block text-sm font-semibold text-gray-300 mb-2">Check-out</label>
                                <input type="date" required onChange={(e) => setDates({...dates, checkOut: e.target.value})} className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:outline-none focus:border-brandGold" />
                            </div>
                            <button type="submit" className="w-full bg-gradient-to-r from-brandGoldDark to-brandGold text-brandNavy py-4 rounded-md font-bold text-lg hover:shadow-[0_0_20px_rgba(201,158,86,0.4)] transition-all">
                                Hold Room for 10 Mins
                            </button>
                        </form>
                    ) : (
                        <div className="text-center">
                            <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-lg mb-6">
                                <p className="text-red-400 font-semibold mb-1">Room Held!</p>
                                <p className="text-3xl font-bold text-white">
                                    {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Please confirm before time runs out.</p>
                            </div>
                            <div className="text-left text-gray-300 mb-6 border-t border-brandGold/20 pt-4">
                                <p className="flex justify-between text-xl font-bold text-brandGold mt-2"><span>Total:</span> <span>${holdData.totalPrice}</span></p>
                            </div>
                            <button onClick={handleConfirm} className="w-full bg-green-600 text-white py-4 rounded-md font-bold text-lg hover:bg-green-500 transition">
                                Confirm & Pay
                            </button>
                            <button onClick={() => setHoldData(null)} className="w-full text-gray-400 text-sm mt-4 hover:text-white transition">
                                Cancel Hold
                            </button>
                        </div>
                    )}
                </aside>

                {/* BOTTOM: Verified Reviews Section */}
                <div className="lg:col-span-3 mt-10 border-t border-brandGold/20 pt-10">
                    <h3 className="font-serif text-3xl text-white mb-6">Guest Reviews</h3>

                    {/* Leave a Review Form */}
                    <form onSubmit={handleReviewSubmit} className="bg-brandNavyLight p-6 rounded-xl border border-brandGold/20 mb-8">
                        <h4 className="text-brandGold font-semibold mb-4">Leave a Review</h4>
                        {reviewMessage && (
                            <p className={`text-sm mb-4 ${reviewMessage.includes('success') ? 'text-green-400' : 'text-red-400'}`}>
                                {reviewMessage}
                            </p>
                        )}
                        
                        <div className="flex gap-4 mb-4">
                            <select 
                                value={newReview.rating} 
                                onChange={(e) => setNewReview({...newReview, rating: Number(e.target.value)})}
                                className="bg-brandNavy border border-brandGold/30 text-white p-2 rounded-md focus:outline-none focus:border-brandGold"
                            >
                                <option value={5}>5 Stars ★★★★★</option>
                                <option value={4}>4 Stars ★★★★</option>
                                <option value={3}>3 Stars ★★★</option>
                                <option value={2}>2 Stars ★★</option>
                                <option value={1}>1 Star ★</option>
                            </select>
                        </div>
                        <textarea 
                            placeholder="Share your experience..." 
                            value={newReview.comment}
                            onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                            className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:outline-none focus:border-brandGold mb-4"
                            rows="3"
                            required
                        />
                        <button 
                            type="submit" 
                            disabled={reviewLoading}
                            className="bg-brandGold text-brandNavy px-6 py-2 rounded-md font-bold hover:bg-brandGoldLight transition disabled:opacity-50"
                        >
                            {reviewLoading ? 'Submitting...' : 'Submit Review'}
                        </button>
                    </form>

                    {/* Reviews List */}
                    <div className="space-y-4">
                        {reviews.length === 0 ? (
                            <p className="text-gray-400">No reviews yet. Be the first to stay and review!</p>
                        ) : (
                            reviews.map(review => (
                                <div key={review._id} className="bg-brandNavyLight p-4 rounded-lg border border-brandGold/10">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-bold text-white">{review.userId?.name || 'Anonymous'}</span>
                                        <span className="text-brandGold">{'★'.repeat(review.rating)}</span>
                                    </div>
                                    <p className="text-gray-300 text-sm">{review.comment}</p>
                                    <p className="text-xs text-gray-500 mt-2">
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </main>
        </div>
    );
};

export default Details;