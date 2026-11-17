import { useState, useEffect } from 'react';
import axios from 'axios';
import HotelCard from '../components/HotelCard';
import MapView from '../components/MapView'; // <-- IMPORT MAP

const Hotels = () => {
    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    
    // NEW: State for View Toggle
    const [viewMode, setViewMode] = useState('list'); 

    useEffect(() => {
        const fetchHotels = async () => {
            setLoading(true);
            try {
                // If in map view, fetch ALL hotels (limit 100) to show all pins
                const limit = viewMode === 'map' ? 100 : 6;
                const res = await axios.get(`/api/hotels?page=${page}&limit=${limit}&search=${search}`);
                setHotels(res.data.hotels);
                setTotalPages(res.data.totalPages || 1);
                setLoading(false);
            } catch (err) { setLoading(false); }
        };
        fetchHotels();
    }, [page, search, viewMode]); // Re-fetch when viewMode changes

    const handleSearchSubmit = (e) => { e.preventDefault(); setPage(1); setSearch(searchInput); };

    return (
        <div className="bg-brandNavy min-h-screen py-12">
            <main className="max-w-7xl mx-auto px-4">
                
                {/* Header & Controls */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-brandGold/20 pb-6 gap-4">
                    <div>
                        <p className="text-brandGold text-xs font-bold tracking-widest mb-1">DISCOVER</p>
                        <h2 className="font-serif text-4xl text-white">Available Hotels</h2>
                    </div>
                    
                    <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto items-center">
                        {/* Search Bar */}
                        <form onSubmit={handleSearchSubmit} className="flex w-full md:w-auto gap-2">
                            <input 
                                type="text" placeholder="Search by city..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                                className="bg-brandNavyLight border border-brandGold/30 text-white rounded-md px-4 py-2 w-full md:w-64 focus:outline-none focus:border-brandGold transition"
                            />
                            <button type="submit" className="bg-brandGold text-brandNavy px-6 py-2 rounded-md font-bold hover:bg-brandGoldLight transition">Search</button>
                        </form>

                        {/* View Toggle */}
                        <div className="flex bg-brandNavyLight border border-brandGold/30 rounded-md overflow-hidden">
                            <button 
                                onClick={() => setViewMode('list')}
                                className={`px-4 py-2 text-sm font-semibold transition ${viewMode === 'list' ? 'bg-brandGold text-brandNavy' : 'text-gray-400 hover:text-white'}`}
                            >
                                List View
                            </button>
                            <button 
                                onClick={() => setViewMode('map')}
                                className={`px-4 py-2 text-sm font-semibold transition ${viewMode === 'map' ? 'bg-brandGold text-brandNavy' : 'text-gray-400 hover:text-white'}`}
                            >
                                Map View
                            </button>
                        </div>
                    </div>
                </div>

                {/* Content Area */}
                {loading ? (
                    <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-4 border-brandGold"></div></div>
                ) : hotels.length === 0 ? (
                    <div className="text-center py-20 text-gray-400 text-xl border border-brandGold/20 rounded-xl bg-brandNavyLight">No hotels found for "{search}".</div>
                ) : (
                    <>
                        {viewMode === 'list' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {hotels.map(hotel => <HotelCard key={hotel._id} hotel={hotel} />)}
                            </div>
                        ) : (
                            <MapView hotels={hotels} />
                        )}
                    </>
                )}

                {/* Pagination (Only show in List View) */}
                {viewMode === 'list' && totalPages > 1 && (
                    <div className="flex justify-center items-center mt-12 gap-4">
                        <button disabled={page === 1} onClick={() => setPage(page - 1)} className="px-6 py-2 bg-brandNavyLight border border-brandGold/30 rounded-md text-brandGold font-semibold disabled:opacity-50 hover:bg-brandGold/10 transition">&larr; Previous</button>
                        <span className="text-gray-400">Page {page} of {totalPages}</span>
                        <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="px-6 py-2 bg-brandNavyLight border border-brandGold/30 rounded-md text-brandGold font-semibold disabled:opacity-50 hover:bg-brandGold/10 transition">Next &rarr;</button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Hotels;