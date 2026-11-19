import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import grandstayIcon from '../assets/grandstay-icon.png';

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

    // CALCULATE DATA FOR THE CHART (FIXED MATH)
    const calculateSpending = () => {
        const spendingMap = {};
        
        const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
        
        confirmedBookings.forEach(booking => {
            const hotelName = booking.hotelId?.name || 'Unknown Hotel';
            // FIX: Use Number() and Math.abs() to ensure we don't get negative or string concatenation bugs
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
    // FIX: Ensure it's a number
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
                        
                        {/* Text Summary */}
                        <div>
                            <h2 className="font-serif text-2xl text-white mb-2">Your Travel Stats</h2>
                            <p className="text-gray-400 text-sm mb-6">See where you've spent your time and money.</p>
                            
                            <div className="bg-brandNavy p-4 rounded-lg border border-brandGold/20 inline-block">
                                <p className="text-xs text-gray-400 uppercase font-semibold">Total Spent</p>
                                <p className="text-3xl font-bold text-brandGoldLight">
                                    ${totalSpent.toFixed(2)}
                                </p>
                            </div>
                            
                            <p className="mt-4 text-sm text-gray-400">
                                Across <span className="text-white font-bold">{bookings.filter(b => b.status === 'confirmed').length}</span> confirmed stays.
                            </p>
                        </div>

                        {/* The Donut Chart */}
                        <div className="h-[300px] w-full min-h-[300px] relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={90}
                                        paddingAngle={5}
                                        dataKey="value"
                                        isAnimationActive={true}
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        formatter={(value) => `$${Number(value).toFixed(2)}`}
                                        contentStyle={{ backgroundColor: '#0a1128', borderColor: '#c99e56', borderRadius: '8px', color: '#fff' }}
                                    />
                                    <Legend 
                                        verticalAlign="bottom" 
                                        height={36} 
                                        iconType="circle"
                                        wrapperStyle={{ fontSize: '12px', color: '#fff' }}
                                    />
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
                    <div className="bookings-list">
                        {bookings.map((booking) => {
                            const hotel = booking.hotelId || { name: "Hotel Removed", location: "Unknown", image: "" };
                            const statusClass = booking.status === 'confirmed'
                                ? 'booking-card__status--confirmed'
                                : booking.status === 'held'
                                    ? 'booking-card__status--held'
                                    : 'booking-card__status--cancelled';

                            return (
                                <article key={booking._id} className="booking-card">
                                    <div className="booking-card__image-wrap">
                                        {hotel.image ? (
                                            <img src={hotel.image} alt={hotel.name} className="booking-card__image" />
                                        ) : (
                                            <div className="booking-card__image booking-card__image--fallback" />
                                        )}
                                        <span className={`booking-card__status ${statusClass}`}>{booking.status}</span>
                                    </div>
                                    <div className="booking-card__details">
                                        <img src={grandstayIcon} alt="GrandStay" className="booking-card__lotus" />
                                        <h2>{hotel.name}</h2>
                                        <p className="booking-card__subtitle">HOTEL &amp; RESORT</p>
                                        <div className="booking-card__divider" />
                                        <p className="booking-card__location">
                                            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                                <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5Z"/>
                                            </svg>
                                            <span>{hotel.location}</span>
                                        </p>
                                        <div className="booking-card__meta">
                                            <div>
                                                <span>Check-in</span>
                                                <time>{new Date(booking.checkIn).toLocaleDateString()}</time>
                                            </div>
                                            <div>
                                                <span>Check-out</span>
                                                <time>{new Date(booking.checkOut).toLocaleDateString()}</time>
                                            </div>
                                            <div>
                                                <span>Booked on</span>
                                                <time>{new Date(booking.createdAt).toLocaleDateString()}</time>
                                            </div>
                                        </div>
                                        <div className="booking-card__price-row">
                                            <div className="booking-card__price">
                                                <span>${Math.abs(Number(booking.totalPrice) || 0).toLocaleString()}</span>
                                                <small>/ Total</small>
                                            </div>
                                            {hotel._id ? (
                                                <Link to={`/details/${hotel._id}`} className="booking-card__button">
                                                    VIEW STAY <span aria-hidden="true">→</span>
                                                </Link>
                                            ) : (
                                                <span className="booking-card__button booking-card__button--disabled">VIEW STAY <span aria-hidden="true">→</span></span>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyBookings;