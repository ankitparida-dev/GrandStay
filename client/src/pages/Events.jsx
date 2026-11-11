import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Events = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Search State
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            try {
                // Pass the search query to the backend
                const res = await axios.get(`/api/events?search=${search}`);
                setEvents(res.data);
                setLoading(false);
            } catch (err) {
                setError("Could not load events.");
                setLoading(false);
            }
        };
        fetchEvents();
    }, [search]); // Re-run when 'search' changes

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setSearch(searchInput); // Trigger the useEffect
    };

    return (
        <div className="bg-brandNavy min-h-screen py-12">
            <main className="max-w-7xl mx-auto px-4">
                
                {/* Header & Search Bar */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-12 border-b border-brandGold/20 pb-6 gap-4">
                    <div>
                        <p className="text-brandGold text-xs font-bold tracking-widest mb-1">DISCOVER</p>
                        <h1 className="font-serif text-4xl text-white">Upcoming Events</h1>
                    </div>
                    
                    <form onSubmit={handleSearchSubmit} className="flex w-full md:w-auto gap-2">
                        <input 
                            type="text" 
                            placeholder="Search by event or city..." 
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="bg-brandNavyLight border border-brandGold/30 text-white rounded-md px-4 py-2 w-full md:w-80 focus:outline-none focus:border-brandGold focus:ring-1 focus:ring-brandGold transition"
                        />
                        <button type="submit" className="bg-brandGold text-brandNavy px-6 py-2 rounded-md font-bold hover:bg-brandGoldLight transition">
                            Search
                        </button>
                    </form>
                </div>

                {/* Events Grid */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-brandGold"></div>
                    </div>
                ) : error ? (
                    <div className="text-center py-20 text-red-400 bg-brandNavyLight rounded-xl border border-red-900/50">{error}</div>
                ) : events.length === 0 ? (
                    <div className="text-center py-20 text-gray-400 text-xl border border-brandGold/20 rounded-xl bg-brandNavyLight">
                        No events found for "{search}". Try a different search.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {events.map(event => (
                            <div key={event._id} className="bg-brandNavyLight border border-brandGold/20 rounded-xl overflow-hidden group hover:border-brandGold/60 hover:shadow-[0_0_30px_rgba(201,158,86,0.15)] transition-all duration-500">
                                <div className="relative h-48 overflow-hidden">
                                    <img src={event.image} alt={event.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    <div className="absolute top-4 left-4 bg-brandGold text-brandNavy px-3 py-1 rounded-lg text-center shadow-lg">
                                        <span className="block text-[10px] font-bold uppercase">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                                        <span className="block text-xl font-bold leading-none">{new Date(event.date).getDate()}</span>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-serif text-xl text-white font-semibold">{event.name}</h3>
                                        <span className="bg-brandGold/10 text-brandGold text-xs font-bold px-2 py-1 rounded border border-brandGold/20">{event.type}</span>
                                    </div>
                                    <p className="text-sm text-gray-400 mb-4">📍 {event.location}</p>
                                    <div className="flex justify-between items-center pt-4 border-t border-brandGold/20">
                                        <div className="text-sm text-gray-500">From <span className="text-xl font-bold text-brandGoldLight">${event.price}</span></div>
                                        <Link to={`/events/${event._id}`} className="border border-brandGold text-brandGold px-4 py-2 rounded-md text-sm font-semibold hover:bg-brandGold hover:text-brandNavy transition">
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default Events;