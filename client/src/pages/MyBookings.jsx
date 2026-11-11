import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!token) {
            navigate('/auth');
            return;
        }

        const fetchBookings = async () => {
            try {
                const res = await axios.get('/api/bookings/my-bookings', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setBookings(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching bookings:", err);
                setLoading(false);
            }
        };
        fetchBookings();
    }, [token, navigate]);

    if (loading) {
        return (
            <div className="bg-brandNavy min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-brandGold"></div>
            </div>
        );
    }

    return (
        <div className="bg-brandNavy min-h-screen py-12">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="font-serif text-4xl text-white mb-8 border-b border-brandGold/20 pb-4">My Bookings</h1>

                {bookings.length === 0 ? (
                    <div className="bg-brandNavyLight border border-brandGold/20 p-10 rounded-xl shadow-lg text-center">
                        <p className="text-gray-400 text-lg mb-6">You haven't made any bookings yet.</p>
                        <Link to="/hotels" className="inline-block bg-brandGold text-brandNavy px-6 py-3 rounded-md font-bold hover:bg-brandGoldLight transition">
                            Explore Hotels
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {bookings.map((booking) => {
                            const hotel = booking.hotelId || { name: "Hotel Removed", location: "Unknown", image: "" };
                            
                            return (
                                <div key={booking._id} className="bg-brandNavyLight border border-brandGold/20 rounded-xl shadow-lg flex flex-col md:flex-row overflow-hidden hover:border-brandGold/50 transition-colors">
                                    <img 
                                        src={hotel.image} 
                                        alt={hotel.name} 
                                        className="w-full md:w-64 h-48 md:h-auto object-cover" 
                                    />
                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-serif text-2xl text-white font-semibold">{hotel.name}</h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                                    booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 
                                                    booking.status === 'held' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 
                                                    'bg-red-500/20 text-red-400 border border-red-500/30'
                                                }`}>
                                                    {booking.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-brandGold mb-4">📍 {hotel.location}</p>
                                            
                                            <div className="grid grid-cols-2 gap-4 text-sm text-gray-300 mb-4">
                                                <div>
                                                    <span className="block text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Check-in</span>
                                                    {new Date(booking.checkIn).toLocaleDateString()}
                                                </div>
                                                <div>
                                                    <span className="block text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Check-out</span>
                                                    {new Date(booking.checkOut).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex justify-between items-center border-t border-brandGold/20 pt-4">
                                            <div className="text-sm text-gray-400">
                                                Total Paid: <span className="text-xl font-bold text-brandGoldLight">${booking.totalPrice}</span>
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                Booked on: {new Date(booking.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyBookings;
