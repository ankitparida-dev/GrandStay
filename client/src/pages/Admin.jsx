import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { io } from "socket.io-client"; 
import Toast from '../components/Toast'; 

const Admin = () => {
    const [data, setData] = useState({ bookings: [], stats: { totalRevenue: 0, totalBookings: 0 } });
    const [occupancy, setOccupancy] = useState([]); // <-- NEW STATE
    const [loading, setLoading] = useState(true);
    const { user, token } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ name: '', location: '', price: '', description: '' });
    const [image, setImage] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState(null);

    // Fetch Data Function
    const fetchAdminData = async () => {
        try {
            // Fetch Stats
            const res = await axios.get('/api/admin/stats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(res.data);

            // Fetch Occupancy
            const occRes = await axios.get('/api/admin/occupancy', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOccupancy(occRes.data);

            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
            if (err.response?.status === 401 || err.response?.status === 403) {
                navigate('/auth');
            }
        }
    };

    // Auth Check & Initial Fetch
    useEffect(() => {
        if (!token || user?.role !== 'admin') {
            navigate('/');
            return;
        }
        fetchAdminData();
    }, [token, user, navigate]);

    // Socket.IO Listener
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

        return () => socket.disconnect();
    }, [user]); 

    // Handle Add Hotel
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
            await axios.post('/api/admin/add-hotel', formPayload, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data' 
                }
            });
            alert("Hotel added successfully!");
            setFormData({ name: '', location: '', price: '', description: '' });
            setImage(null);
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
            
            {/* TOAST */}
            {toast && (
                <Toast 
                    message={toast.message} 
                    type={toast.type} 
                    onClose={() => setToast(null)} 
                />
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

                {/* OCCUPANCY REPORT CHART */}
                <div className="bg-brandNavyLight border border-brandGold/20 p-6 rounded-xl shadow-lg mb-12">
                    <h2 className="font-serif text-2xl text-white mb-6 border-b border-brandGold/20 pb-2">Top Performing Hotels (Occupancy)</h2>
                    
                    {occupancy.length === 0 ? (
                        <p className="text-gray-400">No confirmed bookings yet to generate a report.</p>
                    ) : (
                        <div className="space-y-4">
                            {occupancy.map((item, index) => {
                                const maxBookings = occupancy[0].totalBookings;
                                const percentage = (item.totalBookings / maxBookings) * 100;

                                return (
                                    <div key={index} className="flex items-center gap-4">
                                        <div className="w-1/3 text-sm text-gray-300 font-semibold truncate">
                                            {index + 1}. {item.hotelName}
                                        </div>
                                        
                                        <div className="flex-1 bg-brandNavy rounded-full h-6 overflow-hidden border border-brandGold/20">
                                            <div 
                                                className="bg-gradient-to-r from-brandGoldDark to-brandGold h-full rounded-full flex items-center justify-end pr-2 transition-all duration-1000 ease-out"
                                                style={{ width: `${percentage}%` }}
                                            >
                                                <span className="text-xs font-bold text-brandNavy">{item.totalBookings} bookings</span>
                                            </div>
                                        </div>

                                        <div className="w-1/4 text-right text-sm text-brandGoldLight font-bold">
                                            ${item.totalRevenue}
                                        </div>
                                    </div>
                                );
                            })}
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
                </div>
            </main>
        </div>
    );
};

export default Admin;