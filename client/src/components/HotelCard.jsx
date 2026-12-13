import { Link } from 'react-router-dom';
import grandstayIcon from '../assets/grandstay-icon.png';
import fallbackHotelImage from '../assets/hero-slide-2.png';

const HotelCard = ({ hotel }) => {
    const isDirectoryListing = hotel.provider === 'openstreetmap';

    return (
        <article className="hotel-card hotel-card--luxury">
            <div className="hotel-card__image-wrap">
                <img
                    src={hotel.image || fallbackHotelImage}
                    alt={hotel.name}
                    className="hotel-card__image"
                    loading="lazy"
                    onError={(e) => { e.currentTarget.src = fallbackHotelImage; }}
                />
                <div className="hotel-card__rating">
                    {isDirectoryListing
                        ? hotel.rating
                            ? <><span>★</span> {hotel.rating}</>
                            : 'OSM LISTING'
                        : <><span>★</span> 5.0</>}
                </div>
            </div>
            <div className="hotel-card__body">
                <img src={grandstayIcon} alt="GrandStay" className="hotel-card__lotus" />
                <div className="hotel-card__title-row">
                    <h3 className="hotel-card__title">{hotel.name}</h3>
                </div>
                <p className="hotel-card__subtitle">HOTEL &amp; RESORT</p>
                <div className="hotel-card__divider" />
                <p className="hotel-card__location">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5Z"/>
                    </svg>
                    {hotel.location}
                </p>
                <div className="hotel-card__footer">
                    <div className="hotel-card__price">
                        <span className="hotel-card__price-value">
                            {isDirectoryListing ? 'No rate data' : `$${hotel.price}`}
                        </span>
                        {!isDirectoryListing && <span> / night</span>}
                    </div>
                    {isDirectoryListing ? (
                        <span className="hotel-card__book" aria-label="Directory listing only; no booking is available">
                            Directory only
                        </span>
                    ) : (
                        <Link to={`/details/${hotel._id}#booking`} className="hotel-card__book">
                            Book Now <span aria-hidden="true">→</span>
                        </Link>
                    )}
                </div>
                {isDirectoryListing && (
                    <p className="mt-2 text-xs text-gray-400">OpenStreetMap listing only; no price or room availability.</p>
                )}
            </div>
        </article>
    );
};

export default HotelCard;