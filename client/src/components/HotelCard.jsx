import { Link } from 'react-router-dom';

const HotelCard = ({ hotel }) => {
    return (
        <div className="bg-brandNavyLight border border-brandGold/20 rounded-xl overflow-hidden group hover:border-brandGold/60 hover:shadow-[0_0_30px_rgba(201,158,86,0.15)] transition-all duration-500">
            <div className="relative overflow-hidden h-56">
                <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-brandNavyLight to-transparent opacity-90"></div>
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                    <h3 className="font-serif text-2xl text-white font-semibold">{hotel.name}</h3>
                    <div className="bg-brandGold text-brandNavy text-xs font-bold px-2 py-1 rounded shadow-lg">★ 5</div>
                </div>
            </div>
            <div className="p-6">
                <p className="text-gray-400 text-sm mb-6 flex items-center gap-2">📍 {hotel.location}</p>
                <div className="flex justify-between items-center pt-4 border-t border-brandGold/20">
                    <div>
                        <span className="text-sm text-gray-500">From</span>
                        <div className="text-2xl font-bold text-brandGoldLight">${hotel.price} <span className="text-xs font-normal text-gray-500">/ night</span></div>
                    </div>
                    <Link to={`/details/${hotel._id}`} className="border border-brandGold text-brandGold hover:bg-brandGold hover:text-brandNavy px-5 py-2 rounded text-sm font-semibold transition-colors duration-300">
                        Book Now
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default HotelCard;