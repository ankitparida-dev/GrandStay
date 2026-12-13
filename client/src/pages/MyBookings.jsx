import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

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

    // Calculate Donut Chart Data
    const calculateSpending = () => {
        const spendingMap = {};
        const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
        
        confirmedBookings.forEach(booking => {
            const hotelName = booking.hotelId?.name || 'Unknown Hotel';
            const price = Math.abs(Number(booking.totalPrice)) || 0; 
            if (spendingMap[hotelName]) {
                spendingMap[hotelName] += price;
            } else {
                spendingMap[hotelName] = price;
            }
        });

        return Object.keys(spendingMap).map(key => ({
            name: key,
            value: spendingMap[key]
        }));
    };

    const chartData = calculateSpending();
    const totalSpent = chartData.reduce((acc, curr) => acc + Number(curr.value), 0);
    const COLORS = ['#c99e56', '#e6c888', '#b08947', '#8a6d38', '#f5e1b6'];

    if (loading) {
        return (
            <div className="bg-brandNavy min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-brandGold"></div>
            </div>
        );
    }

    return (
        <div className="bg-brandNavy min-h-screen py-12">
            <div className="max-w-5xl mx-auto px-4">
                <h1 className="font-serif text-4xl text-white mb-8 border-b border-brandGold/20 pb-4">My Bookings</h1>

                {/* TRAVEL STATS CHART */}
                {chartData.length > 0 && (
                    <div className="bg-brandNavyLight border border-brandGold/20 p-8 rounded-xl shadow-lg mb-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div>
                            <h2 className="font-serif text-2xl text-white mb-2">Your Travel Stats</h2>
                            <p className="text-gray-400 text-sm mb-6">See where you've spent your time and money.</p>
                            <div className="bg-brandNavy p-4 rounded-lg border border-brandGold/20 inline-block">
                                <p className="text-xs text-gray-400 uppercase font-semibold">Total Spent</p>
                                <p className="text-3xl font-bold text-brandGoldLight">${totalSpent.toFixed(2)}</p>
                            </div>
                            <p className="mt-4 text-sm text-gray-400">
                                Across <span className="text-white font-bold">{bookings.filter(b => b.status === 'confirmed').length}</span> confirmed stays.
                            </p>
                        </div>
                        <div className="h-[300px] w-full min-h-[300px] relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" isAnimationActive={true}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} contentStyle={{ backgroundColor: '#0a1128', borderColor: '#c99e56', borderRadius: '8px', color: '#fff' }} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#fff' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* BOOKINGS LIST */}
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
                            const hotel = booking.hotelId || { name: "Hotel Removed", location: "Unknown", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945" };
                            
                            return (
                                <div key={booking._id} className="bg-brandNavyLight border border-brandGold/20 rounded-xl shadow-lg flex flex-col md:flex-row overflow-hidden hover:border-brandGold/50 transition-colors">
                                    <img src={hotel.image} alt={hotel.name} className="w-full md:w-64 h-48 md:h-auto object-cover" />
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
                                        
                                        <div className="flex justify-between items-center border-t border-brandGold/20 pt-4 mt-4">
                                            <div className="text-sm text-gray-400">
                                                Total Paid: <span className="text-xl font-bold text-brandGoldLight">${Math.abs(Number(booking.totalPrice)).toFixed(2)}</span>
                                            </div>
                                            
                                            <div className="flex gap-3">
                                                <a 
                                                    href={`http://localhost:5000/api/bookings/${booking._id}/calendar`}
                                                    download
                                                    className="bg-brandGold/20 text-brandGold border border-brandGold/50 px-4 py-2 rounded-md hover:bg-brandGold hover:text-brandNavy transition text-sm font-semibold flex items-center gap-2"
                                                >
                                                    📅 Add to Calendar
                                                </a>

                                                {booking.status === 'confirmed' && booking.hotelId && (
                                                    <Link 
                                                        to={`/details/${booking.hotelId._id}#reviews`}
                                                        className="bg-brandGold text-brandNavy px-4 py-2 rounded-md hover:bg-brandGoldLight transition text-sm font-bold flex items-center gap-2"
                                                    >
                                                        ⭐ Leave a Review
                                                    </Link>
                                                )}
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