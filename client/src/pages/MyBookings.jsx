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
        // If no token, kick them to login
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
            <div className="bg-lightGray min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-gold"></div>
            </div>
        );
    }

    return (
        <div className="bg-lightGray min-h-screen py-12">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="font-serif text-4xl text-navy mb-8">My Bookings</h1>

                {bookings.length === 0 ? (
                    <div className="bg-white p-10 rounded-xl shadow-sm text-center">
                        <p className="text-gray-500 text-lg mb-6">You haven't made any bookings yet.</p>
                        <Link to="/hotels" className="bg-gold text-white px-6 py-3 rounded-md font-semibold hover:bg-goldHover transition">
                            Explore Hotels
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {bookings.map((booking) => {
                            // Safety check: if hotel was deleted, show fallback
                            const hotel = booking.hotelId || { name: "Hotel Removed", location: "Unknown", image: "" };
                            
                            return (
                                <div key={booking._id} className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row overflow-hidden hover:shadow-md transition-shadow">
                                    <img 
                                        src={hotel.image} 
                                        alt={hotel.name} 
                                        className="w-full md:w-64 h-48 md:h-auto object-cover" 
                                    />
                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-serif text-2xl text-navy font-semibold">{hotel.name}</h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                                    booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : 
                                                    booking.status === 'held' ? 'bg-yellow-100 text-yellow-700' : 
                                                    'bg-red-100 text-red-700'
                                                }`}>
                                                    {booking.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500 mb-4">📍 {hotel.location}</p>
                                            
                                            <div className="grid grid-cols-2 gap-4 text-sm text-gray-700 mb-4">
                                                <div>
                                                    <span className="block text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Check-in</span>
                                                    {new Date(booking.checkIn).toLocaleDateString()}
                                                </div>
                                                <div>
                                                    <span className="block text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Check-out</span>
                                                    {new Date(booking.checkOut).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex justify-between items-center border-t pt-4">
                                            <div className="text-sm text-gray-500">
                                                Total Paid: <span className="text-xl font-bold text-navy">${booking.totalPrice}</span>
                                            </div>
                                            <div className="text-xs text-gray-400">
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
