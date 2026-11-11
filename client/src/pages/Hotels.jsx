import { useState, useEffect } from 'react';
import axios from 'axios';
import HotelCard from '../components/HotelCard';

const PAGE_SIZE = 6;

const Hotels = () => {
    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Pagination & Search State
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');

    useEffect(() => {
        const fetchHotels = async () => {
            setLoading(true);
            try {
                // Fetch hotels based on current page and search term
                const res = await axios.get(`/api/hotels?page=${page}&limit=6&search=${search}`);
                
                // Safety check: ensure we get an array
                if (res.data && res.data.hotels) {
                    setHotels(res.data.hotels);
                    setTotalPages(res.data.totalPages || 1);
                } else {
                    setHotels([]);
                }
                setLoading(false);
            } catch (err) {
                console.error("Error fetching hotels", err);
                setHotels([]); // Reset on error
                setLoading(false);
            }
        };
        fetchHotels();
    }, [page, search]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1); // Reset to page 1 on new search
        setSearch(searchInput);
    };

    return (
        <div className="bg-lightGray min-h-screen py-12">
            <main className="max-w-7xl mx-auto px-4">
                
                {/* Header & Search Bar */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <div>
                        <p className="text-gray-500 text-xs font-bold tracking-widest mb-1">DISCOVER</p>
                        <h2 className="font-serif text-3xl text-navy">Available Hotels</h2>
                    </div>
                    <form onSubmit={handleSearchSubmit} className="flex w-full md:w-auto gap-2">
                        <input 
                            type="text" 
                            placeholder="Search by city (e.g. Paris)..." 
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-80 focus:outline-none focus:border-gold"
                        />
                        <button type="submit" className="bg-gold text-white px-6 py-2 rounded-md font-semibold hover:bg-goldHover transition">
                            Search
                        </button>
                    </form>
                </div>

                {/* Hotel Grid */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-gold"></div>
                    </div>
                ) : hotels.length === 0 ? (
                    <div className="text-center py-20 text-gray-500 text-xl bg-white rounded-xl shadow-sm border border-gray-100">
                        No hotels found for "{search}". Try a different search!
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {/* SAFETY CHECK APPLIED HERE */}
                        {hotels && hotels.length > 0 ? (
                            hotels.map(hotel => <HotelCard key={hotel._id} hotel={hotel} />)
                        ) : null}
                    </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center mt-12 gap-4">
                        <button 
                            disabled={page === 1} 
                            onClick={() => setPage(page - 1)}
                            className="px-6 py-2 bg-white border border-gray-300 rounded-md text-navy font-semibold disabled:opacity-50 hover:bg-gray-50 transition shadow-sm"
                        >
                            &larr; Previous
                        </button>
                        
                        <span className="text-navy font-medium bg-white px-4 py-2 rounded-md border border-gray-300">
                            Page {page} of {totalPages}
                        </span>
                        
                        <button 
                            disabled={page === totalPages} 
                            onClick={() => setPage(page + 1)}
                            className="px-6 py-2 bg-white border border-gray-300 rounded-md text-navy font-semibold disabled:opacity-50 hover:bg-gray-50 transition shadow-sm"
                        >
                            Next &rarr;
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Hotels;
