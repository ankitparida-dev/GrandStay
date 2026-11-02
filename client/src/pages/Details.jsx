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

    useEffect(() => {
        axios.get(`/api/hotels/${id}`).then(res => setHotel(res.data)).catch(err => console.error(err));
    }, [id]);

    const handleBook = async (e) => {
        e.preventDefault();
        if (!token) return navigate('/auth');

        try {
            await axios.post('/api/bookings', 
                { hotelId: id, ...dates },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Booking Confirmed!");
            navigate('/');
        } catch (err) {
            alert(err.response?.data?.message || "Booking failed");
        }
    };

    if (!hotel) return <div className="bg-navy min-h-screen text-gold text-center py-32 text-2xl font-serif">Loading...</div>;

    return (
        <div className="bg-navy min-h-screen py-12">
            <main className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Info */}
                <div className="lg:col-span-2">
                    <img src={hotel.image} alt={hotel.name} className="w-full h-[500px] object-cover rounded-xl mb-8 shadow-2xl border border-gray-800" />
                    <h1 className="font-serif text-5xl text-white mb-4">{hotel.name}</h1>
                    <p className="text-gray-400 mb-6 flex items-center text-lg">
                        <svg className="w-5 h-5 mr-2 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        {hotel.location}
                    </p>
                </div>

                {/* Booking Widget */}
                <aside className="bg-[#0f172a] border border-gray-800 p-8 rounded-xl shadow-2xl h-fit sticky top-28">
                    <h3 className="font-serif text-3xl text-white mb-2">Book Your Stay</h3>
                    <div className="text-4xl font-bold text-gold mb-8">
                        ${hotel.price} <span className="text-sm font-normal text-gray-500">/ night</span>
                    </div>
                    <form onSubmit={handleBook}>
                        <div className="mb-5">
                            <label className="block text-sm font-semibold text-gray-300 mb-2">Check-in</label>
                            <input type="date" required onChange={(e) => setDates({...dates, checkIn: e.target.value})} className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all" />
                        </div>
                        <div className="mb-8">
                            <label className="block text-sm font-semibold text-gray-300 mb-2">Check-out</label>
                            <input type="date" required onChange={(e) => setDates({...dates, checkOut: e.target.value})} className="w-full bg-navy border border-gray-700 text-white p-3 rounded-md focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all" />
                        </div>
                        <button type="submit" className="w-full bg-gradient-to-r from-gold to-yellow-600 text-navy py-4 rounded-md font-bold text-lg shadow-[0_0_15px_rgba(201,158,86,0.3)] hover:shadow-[0_0_25px_rgba(201,158,86,0.6)] hover:-translate-y-0.5 transition-all duration-300">
                            Confirm Reservation
                        </button>
                    </form>
                </aside>
            </main>
        </div>
    );
};

export default Details;