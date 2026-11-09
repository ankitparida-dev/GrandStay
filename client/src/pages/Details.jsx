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
    const [bookingLoading, setBookingLoading] = useState(false);

    useEffect(() => {
        // Fetch specific hotel by MongoDB _id
        axios.get(`/api/hotels/${id}`)
            .then(res => {
                setHotel(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching hotel:", err);
                setLoading(false);
            });
    }, [id]);

    const handleBook = async (e) => {
        e.preventDefault();
        if (!token) {
            alert("You must be logged in to make a booking.");
            return navigate('/auth');
        }

        setBookingLoading(true);

        try {
            const response = await axios.post('/api/bookings', 
                { hotelId: id, ...dates },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert(`Success! ${response.data.message}`);
            navigate('/');
        } catch (err) {
            // This catches the "Dates unavailable" error from the Availability Engine
            alert(err.response?.data?.message || "Booking failed. Please try again.");
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-navy min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-gold"></div>
            </div>
        );
    }

    if (!hotel) {
        return <div className="bg-navy min-h-screen text-white text-center py-32 text-2xl font-serif">Hotel not found.</div>;
    }

    return (
        <div className="bg-navy min-h-screen py-12 font-sans">
            <main className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-10">
                
                {/* Left Side: Hotel Info */}
                <div className="lg:col-span-2">
                    <img 
                        src={hotel.image} 
                        alt={hotel.name} 
                        className="w-full h-[500px] object-cover rounded-xl mb-8 shadow-2xl border border-gray-800" 
                    />
                    <h1 className="font-serif text-5xl text-white mb-4">{hotel.name}</h1>
                    
                    <div className="flex items-center gap-6 mb-6">
                        <p className="text-gray-400 text-lg flex items-center gap-2">
                            <svg className="w-5 h-5 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                            {hotel.location}
                        </p>
                        <div className="bg-gold text-navy px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                            5.0 ★
                        </div>
                    </div>

                    <p className="text-gray-300 leading-relaxed mb-10 text-lg border-b border-gray-800 pb-8">
                        {hotel.description || "Experience luxury at its finest with breathtaking views, world-class amenities, and exceptional service tailored to your every need."}
                    </p>
                    
                    <h3 className="text-2xl text-white font-serif mb-4">Amenities</h3>
                    <div className="flex gap-4 flex-wrap">
                        {hotel.amenities?.map((am, i) => (
                            <span key={i} className="bg-[#0f172a] border border-gray-700 text-gold px-5 py-2 rounded-full text-sm font-medium">
                                {am}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Right Side: Booking Widget */}
                <aside className="bg-[#0f172a] border border-gray-800 p-8 rounded-xl shadow-2xl h-fit sticky top-28">
                    <h3 className="font-serif text-3xl text-white mb-2">Book Your Stay</h3>
                    <div className="text-4xl font-bold text-gold mb-8">
                        ${hotel.price} <span className="text-sm font-normal text-gray-500">/ night</span>
                    </div>
                    
                    <form onSubmit={handleBook}>
                        <div className="mb-5">
                            <label className="block text-sm font-semibold text-gray-300 mb-2">Check-in</label>
                            <input 
                                type="date" 
                                required 
                                disabled={bookingLoading}
                                onChange={(e) => setDates({...dates, checkIn: e.target.value})} 
                                className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold transition-colors disabled:opacity-50" 
                            />
                        </div>
                        <div className="mb-8">
                            <label className="block text-sm font-semibold text-gray-300 mb-2">Check-out</label>
                            <input 
                                type="date" 
                                required 
                                disabled={bookingLoading}
                                onChange={(e) => setDates({...dates, checkOut: e.target.value})} 
                                className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold transition-colors disabled:opacity-50" 
                            />
                        </div>
                        
                        <button 
                            type="submit" 
                            disabled={bookingLoading}
                            className="w-full bg-gradient-to-r from-gold to-yellow-600 text-navy py-4 rounded-md font-bold text-lg hover:shadow-[0_0_20px_rgba(201,158,86,0.4)] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                        >
                            {bookingLoading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-navy" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Processing...
                                </>
                            ) : "Confirm Reservation"}
                        </button>
                    </form>
                    
                    <p className="text-center text-xs text-gray-500 mt-4">You won't be charged yet</p>
                </aside>
            </main>
        </div>
    );
};

export default Details;