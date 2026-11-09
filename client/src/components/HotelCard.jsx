import { Link } from 'react-router-dom';

const HotelCard = ({ hotel }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-lg transition-all duration-300">
            <div className="relative overflow-hidden">
                <img 
                    src={hotel.image} 
                    alt={hotel.name} 
                    className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500" 
                />
                <div className="absolute top-4 left-4 bg-gold text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                    {hotel.rating || 5} ★
                </div>
            </div>
            <div className="p-6">
                <h3 className="font-serif text-xl text-navy font-bold mb-2 group-hover:text-gold transition-colors">
                    {hotel.name}
                </h3>
                <p className="text-sm text-gray-500 mb-4 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                    </svg>
                    {hotel.location}
                </p>
                
                {/* Amenities Tags */}
                <div className="flex gap-2 text-xs text-gray-500 mb-6 border-b border-gray-100 pb-4">
                    {hotel.amenities?.slice(0, 3).map((am, i) => (
                        <span key={i} className="bg-gray-50 px-2 py-1 rounded border border-gray-200">
                            {am}
                        </span>
                    ))}
                </div>

                <div className="flex justify-between items-center">
                    <div>
                        <span className="text-2xl font-bold text-navy">${hotel.price}</span>
                        <span className="text-xs text-gray-500"> / night</span>
                    </div>
                    {/* IMPORTANT: Use hotel._id for MongoDB */}
                    <Link 
                        to={`/details/${hotel._id}`} 
                        className="bg-gold text-white px-5 py-2 rounded-md text-sm font-semibold hover:bg-goldHover transition"
                    >
                        Book Now
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default HotelCard;