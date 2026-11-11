import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import HotelCard from '../components/HotelCard';

const PAGE_SIZE = 6;

const Hotels = () => {
    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchParams] = useSearchParams();
    const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
    const [search, setSearch] = useState((searchParams.get('search') || '').trim().toLowerCase());

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');

        axios.get('/api/hotels', {
            params: { page, limit: PAGE_SIZE, search },
            signal: controller.signal,
        })
            .then(res => {
                const responseHotels = Array.isArray(res.data) ? res.data : res.data?.hotels;
                if (!Array.isArray(responseHotels)) {
                    throw new Error('The hotel service returned an unexpected response.');
                }
                setHotels(responseHotels);
                setTotalPages(res.data?.totalPages || Math.max(1, Math.ceil(responseHotels.length / PAGE_SIZE)));
            })
            .catch(fetchError => {
                if (controller.signal.aborted) return;
                console.error('Error fetching hotels', fetchError);
                setHotels([]);
                setError('We couldn’t load hotels right now. Please try again in a moment.');
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [page, search]);

    const handleSearchSubmit = event => {
        event.preventDefault();
        setPage(1);
        setSearch(searchInput.trim().toLowerCase());
    };

    return (
        <div className="hotels-page">
            <main className="hotels-content">
                <header className="hotels-header">
                    <div>
                        <p className="eyebrow">DISCOVER</p>
                        <h1>Available Hotels</h1>
                    </div>
                    <form className="hotels-search" onSubmit={handleSearchSubmit}>
                        <label className="sr-only" htmlFor="hotel-search">Search by city or hotel</label>
                        <input
                            id="hotel-search"
                            type="search"
                            placeholder="Search by city or hotel..."
                            value={searchInput}
                            onChange={event => setSearchInput(event.target.value)}
                        />
                        <button type="submit">Search</button>
                    </form>
                </header>

                {loading ? (
                    <div className="hotels-empty-state" role="status">Finding your next stay…</div>
                ) : error ? (
                    <div className="hotels-empty-state" role="alert">{error}</div>
                ) : hotels.length ? (
                    <>
                        <div className="hotels-grid">
                            {hotels.map(hotel => (
                                <HotelCard key={hotel._id || hotel.id} hotel={hotel} />
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <nav className="hotels-pagination" aria-label="Hotel pages">
                                <button
                                    type="button"
                                    onClick={() => setPage(currentPage => currentPage - 1)}
                                    disabled={page === 1}
                                >
                                    ← Previous
                                </button>
                                <span className="hotels-pagination__status">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setPage(currentPage => currentPage + 1)}
                                    disabled={page === totalPages}
                                >
                                    Next →
                                </button>
                            </nav>
                        )}
                    </>
                ) : (
                    <div className="hotels-empty-state">
                        <h2>No hotels found for “{searchInput}”</h2>
                        <p>Try searching for a different city or hotel.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Hotels;
