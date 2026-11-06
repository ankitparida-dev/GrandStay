import { Link } from 'react-router-dom';

const HotelCard = ({ hotel }) => {
    const amenities = hotel.amenities?.length ? hotel.amenities : ["Pool", "Spa", "Free WiFi"];

    return (
        <article className="luxury-card overflow-hidden rounded-2xl border border-gray-100 bg-white group">
            <div className="relative overflow-hidden">
                <img src={hotel.image} alt={hotel.name} loading="lazy" className="h-52 w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-navy shadow-sm backdrop-blur">
                    {hotel.rating || 5} <span className="text-[10px]">★</span>
                </div>
            </div>
            <div className="p-5 sm:p-6">
                <h3 className="mb-1 font-serif text-2xl font-semibold text-navy">{hotel.name}</h3>
                <p className="mb-5 flex items-center gap-1 text-xs text-gray-500">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    {hotel.location}
                </p>
                
                {/* Amenities */}
                <div className="mb-5 flex flex-wrap gap-x-4 gap-y-2 border-b border-gray-100 pb-4 text-[10px] text-gray-500">
                    {amenities.map((am, i) => (
                        <span key={i} className="flex items-center gap-1">
                            {am === "Pool" && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>}
                            {am === "Spa" && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>}
                            {am === "Free WiFi" && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"></path></svg>}
                            {am}
                        </span>
                    ))}
                </div>

                <div className="flex items-center justify-between">
                    <div>
                        <span className="text-2xl font-semibold text-navy">${hotel.price}</span>
                        <span className="text-xs text-gray-500"> / night</span>
                    </div>
                    <Link to={`/details/${hotel.id}`} className="rounded-full bg-navy px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-gold">
                        Discover
                    </Link>
                </div>
            </div>
        </article>
    );
};

export default HotelCard;