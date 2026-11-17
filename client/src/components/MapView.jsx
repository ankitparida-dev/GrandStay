import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css'; // IMPORTANT: Import Leaflet CSS
import { Link } from 'react-router-dom';
import L from 'leaflet';

// Fix for default Leaflet marker icons not showing in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const MapView = ({ hotels }) => {
    // Center the map on the first hotel, or default to a global view
    const center = hotels.length > 0 && hotels[0].latitude 
        ? [hotels[0].latitude, hotels[0].longitude] 
        : [20, 0];

    return (
        <div className="h-[600px] w-full rounded-xl overflow-hidden border border-brandGold/20 shadow-2xl z-0 relative">
            <MapContainer center={center} zoom={3} style={{ height: '100%', width: '100%' }}>
                
                {/* CARTO Dark Matter Tiles with your API Key */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=cb1_59vs_1_c30b2bf7d8efe3446835f5c8"
                />
                
                {hotels.map((hotel) => {
                    // Only render markers for hotels that have coordinates
                    if (!hotel.latitude || !hotel.longitude) return null;
                    
                    return (
                        <Marker 
                            key={hotel._id} 
                            position={[hotel.latitude, hotel.longitude]}
                        >
                            <Popup className="custom-popup">
                                <div className="w-48">
                                    <img src={hotel.image} alt={hotel.name} className="w-full h-24 object-cover rounded-t-md mb-2" />
                                    <h3 className="font-bold text-navy text-sm">{hotel.name}</h3>
                                    <p className="text-xs text-gray-500 mb-2">{hotel.location}</p>
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-gold">${hotel.price}</span>
                                        <Link to={`/details/${hotel._id}`} className="bg-gold text-white text-xs px-2 py-1 rounded">
                                            View
                                        </Link>
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
};

export default MapView;