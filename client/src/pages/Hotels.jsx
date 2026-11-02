import { useState, useEffect } from 'react';
import axios from 'axios';
import HotelCard from '../components/HotelCard';

const Hotels = () => {
    const [hotels, setHotels] = useState([]);
    const [maxPrice, setMaxPrice] = useState(500);

    useEffect(() => {
        axios.get('/api/hotels').then(res => setHotels(res.data)).catch(err => console.error(err));
    }, []);

    const filteredHotels = hotels.filter(h => h.price <= maxPrice);

    return (
        <div className="bg-navy min-h-screen py-12">
            <main className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-10">
                {/* Sidebar */}
                <aside className="bg-[#0f172a] border border-gray-800 p-8 rounded-xl shadow-2xl h-fit sticky top-28">
                    <h3 className="font-serif text-2xl text-white mb-6 border-b border-gray-800 pb-4">Filters</h3>
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-medium text-gray-300">Max Price</h4>
                            <span className="text-gold font-bold text-lg">${maxPrice}</span>
                        </div>
                        <input 
                            type="range" min="100" max="500" value={maxPrice} 
                            onChange={(e) => setMaxPrice(e.target.value)} 
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-gold"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-2">
                            <span>$100</span>
                            <span>$500</span>
                        </div>
                    </div>
                </aside>

                {/* Hotel Grid */}
                <section className="md:col-span-3">
                    <h2 className="font-serif text-3xl text-white mb-8">Available Hotels</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {filteredHotels.map(hotel => <HotelCard key={hotel.id} hotel={hotel} />)}
                    </div>
                </section>
            </main>
        </div>
    );
};

export default Hotels;