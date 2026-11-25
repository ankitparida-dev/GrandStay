import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { io } from "socket.io-client"; 
import Toast from '../components/Toast'; 
// IMPORT RECHARTS COMPONENTS
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Admin = () => {
    const [data, setData] = useState({ bookings: [], stats: { totalRevenue: 0, totalBookings: 0 } });
    const [eventTickets, setEventTickets] = useState([]);
    const [occupancy, setOccupancy] = useState([]); 
    const [loading, setLoading] = useState(true);
    const { user, token } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ name: '', location: '', price: '', description: '' });
    const [image, setImage] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState(null);

    const fetchAdminData = async () => {
        try {
            const headers = { Authorization: `Bearer ${token}` };
            const [res, occRes, ticketsRes] = await Promise.all([
                axios.get('/api/admin/stats', { headers }),
                axios.get('/api/admin/occupancy', { headers }),
                axios.get('/api/admin/tickets', { headers })
            ]);
            setData(res.data);
            setOccupancy(occRes.data);
            setEventTickets(ticketsRes.data);

            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
            if (err.response?.status === 401 || err.response?.status === 403) {
                navigate('/auth');
            }
        }
    };

    useEffect(() => {
        if (!token || user?.role !== 'admin') {
            navigate('/');
            return;
        }
        fetchAdminData();
    }, [token, user, navigate]);

    useEffect(() => {
        if (user?.role !== 'admin') return; 
        const socket = io("http://localhost:5000"); 

        socket.on("newBooking", (payload) => {
            setToast({
                message: `${payload.hotel} booked by ${payload.user}`,
                type: 'success'
            });
            fetchAdminData(); 
        });

        socket.on("newHotel", (payload) => {
            setToast({
                message: payload.message || `New hotel added: ${payload.hotel}`,
                type: 'success'
            });
            fetchAdminData();
        });

        socket.on("newTicket", (payload) => {
            setToast({
                message: `${payload.event} tickets booked by ${payload.user} (${payload.quantity})`,
                type: 'success'
            });
            fetchAdminData();
        });

        return () => socket.disconnect();
    }, [user]); 

    const handleAddHotel = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const formPayload = new FormData();
        formPayload.append('name', formData.name);
        formPayload.append('location', formData.location);
        formPayload.append('price', formData.price);
        formPayload.append('description', formData.description);
        formPayload.append('image', image);

        try {
            const response = await axios.post('/api/admin/add-hotel', formPayload, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data' 
                }
            });
            setFormData({ name: '', location: '', price: '', description: '' });
            setImage(null);
            setToast({
                message: `New hotel added: ${response.data.hotel.name}`,
                type: 'success'
            });
            fetchAdminData();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to add hotel");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="bg-brandNavy min-h-screen text-brandGold text-center py-20 text-xl font-serif">Loading Admin Data...</div>;

    return (
        <div className="bg-brandNavy min-h-screen py-12 relative">
            {toast && (
                <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
            )}

            <main className="max-w-7xl mx-auto px-4">
                <h1 className="font-serif text-4xl text-white mb-8 border-b border-brandGold/20 pb-4">Admin Dashboard</h1>

                {/* STATS CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-brandNavyLight border border-brandGold/20 p-6 rounded-xl shadow-lg">
                        <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-2">Total Revenue</p>
                        <h2 className="text-4xl font-bold text-brandGoldLight">${data.stats.totalRevenue}</h2>
                    </div>
                    <div className="bg-brandNavyLight border border-brandGold/20 p-6 rounded-xl shadow-lg">
                        <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-2">Confirmed Bookings</p>
                        <h2 className="text-4xl font-bold text-white">{data.stats.totalBookings}</h2>
                    </div>
                    <div className="bg-brandNavyLight border border-brandGold/20 p-6 rounded-xl shadow-lg">
                        <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-2">System Status</p>
                        <h2 className="text-2xl font-bold text-green-400 mt-2">🟢 Online & Live</h2>
                    </div>
                </div>

                {/* OCCUPANCY REPORT CHART (RECHARTS) */}
                <div className="bg-brandNavyLight border border-brandGold/20 p-8 rounded-xl shadow-2xl mb-12">
                    <div className="flex justify-between items-end mb-8 border-b border-brandGold/20 pb-4">
                        <div>
                            <h2 className="font-serif text-2xl text-white">Top Performing Hotels</h2>
                            <p className="text-xs text-gray-400 mt-1">Based on confirmed bookings</p>
                        </div>
                    </div>
                    
                    {occupancy.length === 0 ? (
                        <p className="text-gray-400 text-center py-10">No confirmed bookings yet to generate a report.</p>
                    ) : (
                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={occupancy}
                                    margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" vertical={false} />
                                    <XAxis 
                                        dataKey="hotelName" 
                                        stroke="#a0aec0" 
                                        tick={{ fill: '#a0aec0', fontSize: 12 }} 
                                        tickLine={false}
                                        axisLine={{ stroke: '#2d3748' }}
                                    />
                                    <YAxis 
                                        stroke="#a0aec0" 
                                        tick={{ fill: '#a0aec0', fontSize: 12 }} 
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <Tooltip 
                                        cursor={{ fill: 'rgba(201, 158, 86, 0.1)' }}
                                        contentStyle={{ backgroundColor: '#0a1128', borderColor: '#c99e56', borderRadius: '8px', color: '#fff' }}
                                        itemStyle={{ color: '#c99e56' }}
                                        formatter={(value, name) => {
                                            if (name === 'totalBookings') return [value, 'Bookings'];
                                            if (name === 'totalRevenue') return [`$${value}`, 'Revenue'];
                                            return [value, name];
                                        }}
                                    />
                                    <Bar 
                                        dataKey="totalBookings" 
                                        radius={[4, 4, 0, 0]} 
                                        maxBarSize={60}
                                    >
                                        {occupancy.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill="#c99e56" />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* ADD HOTEL FORM */}
                    <div className="bg-brandNavyLight border border-brandGold/20 p-6 rounded-xl shadow-lg h-fit">
                        <h2 className="font-serif text-2xl text-white mb-6 border-b border-brandGold/20 pb-2">Add New Hotel</h2>
                        <form onSubmit={handleAddHotel} className="space-y-4">
                            <input type="text" placeholder="Hotel Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:border-brandGold focus:outline-none" />
                            <input type="text" placeholder="Location" required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:border-brandGold focus:outline-none" />
                            <input type="number" placeholder="Price per night" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:border-brandGold focus:outline-none" />
                            <textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-brandNavy border border-brandGold/30 text-white p-3 rounded-md focus:border-brandGold focus:outline-none" rows="3" />
                            
                            <div className="border border-dashed border-brandGold/50 p-4 rounded-md text-center">
                                <label className="block text-sm text-gray-400 mb-2">Upload Image</label>
                                <input type="file" required onChange={e => setImage(e.target.files[0])} className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-brandGold/20 file:text-brandGold hover:file:bg-brandGold/30" />
                            </div>
                            
                            <button type="submit" disabled={isSubmitting} className="w-full bg-brandGold text-brandNavy py-3 rounded-md font-bold hover:bg-brandGoldLight transition disabled:opacity-50 mt-4">
                                {isSubmitting ? 'Uploading...' : 'Add Hotel'}
                            </button>
                        </form>
                    </div>

                    {/* BOOKINGS TABLE */}
                    <div className="lg:col-span-2 bg-brandNavyLight border border-brandGold/20 rounded-xl shadow-lg overflow-hidden">
                        <div className="p-6 border-b border-brandGold/20">
                            <h2 className="font-serif text-2xl text-white">All Bookings (Live)</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-brandNavy text-gray-400 text-xs uppercase tracking-wider">
                                        <th className="p-4 font-semibold">Guest</th>
                                        <th className="p-4 font-semibold">Hotel</th>
                                        <th className="p-4 font-semibold">Dates</th>
                                        <th className="p-4 font-semibold">Total</th>
                                        <th className="p-4 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.bookings.map((booking) => (
                                        <tr key={booking._id} className="border-b border-brandGold/10 hover:bg-brandNavy/50 transition">
                                            <td className="p-4">
                                                <div className="font-semibold text-white">{booking.userId?.name || 'Deleted User'}</div>
                                                <div className="text-xs text-gray-500">{booking.userId?.email}</div>
                                            </td>
                                            <td className="p-4">
                                                <div className="font-semibold text-brandGoldLight">{booking.hotelId?.name || 'Deleted Hotel'}</div>
                                                <div className="text-xs text-gray-500">{booking.hotelId?.location}</div>
                                            </td>
                                            <td className="p-4 text-sm text-gray-400">
                                                {new Date(booking.checkIn).toLocaleDateString()} <br/>
                                                to {new Date(booking.checkOut).toLocaleDateString()}
                                            </td>
                                            <td className="p-4 font-bold text-white">${booking.totalPrice}</td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                                    booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 
                                                    booking.status === 'held' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 
                                                    'bg-red-500/20 text-red-400 border border-red-500/30'
                                                }`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="lg:col-span-3 bg-brandNavyLight border border-brandGold/20 rounded-xl shadow-lg overflow-hidden">
                        <div className="p-6 border-b border-brandGold/20">
                            <h2 className="font-serif text-2xl text-white">Event Ticket Sales (Live)</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-brandNavy text-gray-400 text-xs uppercase tracking-wider">
                                        <th className="p-4 font-semibold">Guest</th>
                                        <th className="p-4 font-semibold">Event</th>
                                        <th className="p-4 font-semibold">Event Date</th>
                                        <th className="p-4 font-semibold">Tickets</th>
                                        <th className="p-4 font-semibold">Total</th>
                                        <th className="p-4 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {eventTickets.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="p-6 text-center text-gray-400">No event ticket sales yet.</td>
                                        </tr>
                                    ) : eventTickets.map((ticket) => (
                                        <tr key={ticket._id} className="border-b border-brandGold/10 hover:bg-brandNavy/50 transition">
                                            <td className="p-4">
                                                <div className="font-semibold text-white">{ticket.userId?.name || 'Deleted User'}</div>
                                                <div className="text-xs text-gray-500">{ticket.userId?.email}</div>
                                            </td>
                                            <td className="p-4">
                                                <div className="font-semibold text-brandGoldLight">{ticket.eventId?.name || 'Deleted Event'}</div>
                                                <div className="text-xs text-gray-500">{ticket.eventId?.location}</div>
                                            </td>
                                            <td className="p-4 text-sm text-gray-400">
                                                {ticket.eventId?.date ? new Date(ticket.eventId.date).toLocaleDateString() : '—'}
                                            </td>
                                            <td className="p-4 text-white">{ticket.quantity}</td>
                                            <td className="p-4 font-bold text-white">${ticket.totalPrice}</td>
                                            <td className="p-4">
                                                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-green-500/20 text-green-400 border border-green-500/30">
                                                    {ticket.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Admin;