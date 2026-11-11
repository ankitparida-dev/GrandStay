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
    const [holdData, setHoldData] = useState(null);
    const [timeLeft, setTimeLeft] = useState(600);

    useEffect(() => {
        axios.get(`/api/hotels/${id}`).then(res => { setHotel(res.data); setLoading(false); }).catch(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        if (!holdData) return;
        if (timeLeft === 0) { alert("Hold expired!"); setHoldData(null); return; }
        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [holdData, timeLeft]);

    const handleHold = async (e) => {
        e.preventDefault();
        if (!token) return navigate('/auth');
        try {
            const response = await axios.post('/api/bookings/hold', { hotelId: id, ...dates }, { headers: { Authorization: `Bearer ${token}` } });
            setHoldData(response.data.booking);
            setTimeLeft(600);
        } catch (err) { alert(err.response?.data?.message || "Booking failed"); }
    };

    const handleConfirm = async () => {
        try {
            await axios.post(`/api/bookings/${holdData._id}/confirm`, {}, { headers: { Authorization: `Bearer ${token}` } });
            alert("Booking Confirmed!");
            navigate('/my-bookings');
        } catch (err) { alert("Confirmation failed"); }
    };

    if (loading) return <div className="bg-brandNavy min-h-screen text-brandGold text-center py-32 text-xl">Loading...</div>;
    if (!hotel) return <div className="bg-brandNavy min-h-screen text-white text-center py-32 text-xl">Hotel not found.</div>;

    return (
        <div className="bg-brandNavy min-h-screen py-12">
            <main className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2">
                    <img src={hotel.image} alt={hotel.name} className="w-full h-[500px] object-cover rounded-xl mb-8 shadow-2xl border border-brandGold/20" />
                    <h1 className="font-serif text-5xl text-white mb-4">{hotel.name}</h1>
                    <p className="text-brandGold text-lg mb-6">📍 {hotel.location}</p>
                    <p className="text-gray-300 leading-relaxed mb-8">{hotel.description}</p>
                </div>

                <aside className="bg-brandNavyLight border border-brandGold/30 p-8 rounded-xl shadow-[0_0_40px_rgba(0,0,0,0.5)] h-fit sticky top-28">
                    <h3 className="font-serif text-3xl text-white mb-2">Book Your Stay</h3>
                    <div className="text-4xl font-bold text-brandGold mb-8">${hotel.price} <span className="text-sm font-normal text-gray-500">/ night</span></div>

                    {!holdData ? (
                        <form onSubmit={handleHold}>
                            <div className="mb-5">
                                <label className="block text-sm font-semibold text-gray-300 mb-2">Check-in</label>
                                <input type="date" required onChange={(e) => setDates({...dates, checkIn: e.target.value})} className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:border-brandGold focus:outline-none" />
                            </div>
                            <div className="mb-8">
                                <label className="block text-sm font-semibold text-gray-300 mb-2">Check-out</label>
                                <input type="date" required onChange={(e) => setDates({...dates, checkOut: e.target.value})} className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:border-brandGold focus:outline-none" />
                            </div>
                            <button type="submit" className="w-full bg-brandGold text-brandNavy py-4 rounded-md font-bold text-lg hover:bg-brandGoldLight transition shadow-lg">Hold Room for 10 Mins</button>
                        </form>
                    ) : (
                        <div className="text-center">
                            <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-lg mb-6">
                                <p className="text-red-400 font-semibold mb-1">Room Held!</p>
                                <p className="text-3xl font-bold text-white">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</p>
                            </div>
                            <div className="text-left text-gray-300 mb-6 border-t border-brandGold/20 pt-4">
                                <p className="flex justify-between text-xl font-bold text-brandGold mt-2"><span>Total:</span> <span>${holdData.totalPrice}</span></p>
                            </div>
                            <button onClick={handleConfirm} className="w-full bg-green-600 text-white py-4 rounded-md font-bold text-lg hover:bg-green-500 transition">Confirm & Pay</button>
                            <button onClick={() => setHoldData(null)} className="w-full text-gray-400 text-sm mt-4 hover:text-white transition">Cancel Hold</button>
                        </div>
                    )}
                </aside>
            </main>
        </div>
    );
};

export default Details;