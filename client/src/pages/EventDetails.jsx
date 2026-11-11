import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get(`/api/events/${id}`)
            .then(res => {
                setEvent(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [id]);

    if (loading) return <div className="bg-brandNavy min-h-screen text-brandGold text-center py-32 text-xl">Loading Event Details...</div>;
    if (!event) return <div className="bg-brandNavy min-h-screen text-white text-center py-32 text-xl">Event not found.</div>;

    return (
        <div className="bg-brandNavy min-h-screen py-12">
            <main className="max-w-5xl mx-auto px-4">
                
                {/* Back Button */}
                <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-brandGold mb-6 flex items-center gap-2 transition">
                    &larr; Back to Events
                </button>

                <div className="bg-brandNavyLight border border-brandGold/20 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
                    {/* Image */}
                    <div className="md:w-1/2 h-64 md:h-auto">
                        <img src={event.image} alt={event.name} className="w-full h-full object-cover" />
                    </div>

                    {/* Details */}
                    <div className="p-8 md:w-1/2 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <h1 className="font-serif text-3xl text-white font-bold">{event.name}</h1>
                                <span className="bg-brandGold/10 text-brandGold text-xs font-bold px-3 py-1 rounded border border-brandGold/20">
                                    {event.type}
                                </span>
                            </div>
                            <p className="text-brandGold mb-2">📍 {event.location}</p>
                            <p className="text-gray-400 mb-6">📅 {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            
                            <p className="text-gray-300 leading-relaxed mb-8 border-t border-brandGold/20 pt-6">
                                {event.description || "Join us for this amazing event. More details will be shared soon."}
                            </p>
                        </div>

                        <div className="border-t border-brandGold/20 pt-6">
                            <div className="text-3xl font-bold text-brandGoldLight mb-4">${event.price}</div>
                            <button className="w-full bg-gradient-to-r from-brandGoldDark to-brandGold text-brandNavy font-bold py-4 rounded-md hover:shadow-[0_0_20px_rgba(201,158,86,0.4)] transition-all">
                                Book Ticket
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default EventDetails;