import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import HotelCard from '../components/HotelCard';

const Hotels = () => {
    const [hotels, setHotels] = useState([]);
    const [maxPrice, setMaxPrice] = useState(500);
    const [searchParams] = useSearchParams();
    const search = (searchParams.get('search') || '').trim().toLowerCase();

    useEffect(() => {
        axios.get('/api/hotels').then(res => setHotels(res.data)).catch(err => console.error(err));
    }, []);

    const filteredHotels = hotels.filter((hotel) =>
        hotel.price <= maxPrice &&
        (!search || `${hotel.name} ${hotel.location}`.toLowerCase().includes(search))
    );

    return (
        <div className="min-h-screen bg-[#f7f5f0] py-12 sm:py-16">
            <main className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 sm:px-8 md:grid-cols-4 md:gap-10">
                {/* Sidebar */}
                <aside className="h-fit rounded-2xl border border-[#e9e5db] bg-white p-6 shadow-sm md:sticky md:top-28">
                    <h3 className="mb-6 border-b border-gray-100 pb-4 font-serif text-3xl text-navy">Refine your stay</h3>
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-medium text-gray-600">Maximum per night</h4>
                            <span className="text-gold font-bold text-lg">${maxPrice}</span>
                        </div>
                        <input 
                            type="range" min="100" max="500" value={maxPrice} 
                            onChange={(e) => setMaxPrice(Number(e.target.value))}
                            className="w-full cursor-pointer accent-gold"
                        />
                        <div className="mt-2 flex justify-between text-xs text-gray-500">
                            <span>$100</span>
                            <span>$500</span>
                        </div>
                    </div>
                </aside>

                {/* Hotel Grid */}
                <section className="md:col-span-3">
                    <p className="mb-2 text-[10px] font-bold tracking-[0.22em] text-gold">A COLLECTION OF EXCEPTIONAL PLACES</p>
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                        <h2 className="font-serif text-5xl font-medium text-navy">{search ? `Stays in “${searchParams.get('search')}”` : 'Find your next stay'}</h2>
                        <span className="text-sm text-gray-500">{filteredHotels.length} {filteredHotels.length === 1 ? 'stay' : 'stays'} to discover</span>
                    </div>
                    {filteredHotels.length ? (
                        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
                            {filteredHotels.map(hotel => <HotelCard key={hotel.id} hotel={hotel} />)}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                            <p className="mb-2 font-serif text-3xl text-navy">No stays found just yet</p>
                            <p className="text-sm text-gray-500">Try another destination or increase your nightly budget.</p>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default Hotels;