import { Link } from 'react-router-dom';

const HotelCard = ({ hotel }) => {
    const hotelId = hotel._id || hotel.id;

    return (
        <article className="hotel-card group">
            <div className="hotel-card__image-wrap">
                {hotel.image ? (
                    <img
                        src={hotel.image}
                        alt={hotel.name}
                        className="hotel-card__image"
                    />
                ) : (
                    <div className="hotel-card__image-placeholder" aria-label="No hotel image available">
                        Image unavailable
                    </div>
                )}
                {hotel.rating != null && (
                    <div className="hotel-card__rating">
                        <span aria-hidden="true">★</span> {hotel.rating}
                    </div>
                )}
                <span className="hotel-card__image-caption">A GRANDSTAY PICK</span>
            </div>
            <div className="hotel-card__body">
                <div className="hotel-card__title-row">
                    <div>
                        <p className="hotel-card__eyebrow">YOUR NEXT STAY</p>
                        <h3 className="hotel-card__title">{hotel.name}</h3>
                    </div>
                    <span className="hotel-card__arrow" aria-hidden="true">↗</span>
                </div>
                <p className="hotel-card__location">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                    </svg>
                    {hotel.location}
                </p>
                
                <div className="hotel-card__amenities">
                    {hotel.amenities?.slice(0, 3).map((am, i) => (
                        <span key={i}>{am}</span>
                    ))}
                </div>

                <div className="hotel-card__footer">
                    <div className="hotel-card__price">
                        {Number.isFinite(Number(hotel.price)) && hotel.price !== null ? (
                            <>
                                <span className="hotel-card__price-value">${hotel.price}</span>
                                <span> / night</span>
                            </>
                        ) : (
                            <span className="hotel-card__price-unavailable">Price on request</span>
                        )}
                    </div>
                    <Link
                        to={`/details/${hotelId}`}
                        className="hotel-card__book"
                    >
                        View stay <span aria-hidden="true">→</span>
                    </Link>
                </div>
            </div>
        </article>
    );
};

export default HotelCard;