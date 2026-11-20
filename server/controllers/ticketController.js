const Ticket = require('../models/Ticket');
const Event = require('../models/Event');
const crypto = require('crypto');

// 1. Create a Ticket Booking
exports.bookTicket = async (req, res) => {
    try {
        const { eventId, quantity } = req.body;
        const userId = req.user.id;

        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: "Event not found" });

        const totalPrice = event.price * quantity;
        
        // Generate a unique ticket code (e.g., TICK-1234ABCD)
        const ticketCode = 'TICK-' + crypto.randomBytes(4).toString('hex').toUpperCase();

        const newTicket = await Ticket.create({
            userId,
            eventId,
            quantity,
            totalPrice,
            ticketCode
        });

        res.status(201).json({ message: "Tickets booked successfully!", ticket: newTicket });
    } catch (error) {
        res.status(500).json({ message: "Error booking ticket", error: error.message });
    }
};

// 2. Get My Tickets
exports.getMyTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find({ userId: req.user.id })
            .populate('eventId', 'name date location image type')
            .sort({ createdAt: -1 });
        res.status(200).json(tickets);
    } catch (error) {
        res.status(500).json({ message: "Error fetching tickets", error: error.message });
    }
}; 