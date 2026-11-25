const Ticket = require('../models/ticket');
const Event = require('../models/Event');
const crypto = require('crypto');

// @desc    Book an event ticket
// @route   POST /api/tickets
exports.bookTicket = async (req, res) => {
    try {
        const { eventId, quantity } = req.body;
        const userId = req.user.id;

        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: "Event not found" });

        // Calculate total price based on quantity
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

        try {
            const io = req.app.get('socketio');
            if (io) {
                const populatedTicket = await Ticket.findById(newTicket._id)
                    .populate('userId', 'name')
                    .populate('eventId', 'name');

                io.emit('newTicket', {
                    event: populatedTicket?.eventId?.name || event.name,
                    user: populatedTicket?.userId?.name || 'A guest',
                    quantity: newTicket.quantity
                });
            }
        } catch (socketError) {
            console.error("Event Ticket Notification Error:", socketError.message);
        }

        res.status(201).json({ message: "Tickets booked successfully!", ticket: newTicket });
    } catch (error) {
        res.status(500).json({ message: "Error booking ticket", error: error.message });
    }
};

// @desc    Get logged-in user's tickets
// @route   GET /api/tickets/my-tickets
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