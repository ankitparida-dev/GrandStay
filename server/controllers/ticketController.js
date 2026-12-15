const Ticket = require('../models/Ticket');
const Event = require('../models/Event');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// 1. Book Ticket (Fallback)
exports.bookTicket = async (req, res) => {
    try {
        const { eventId, quantity } = req.body;
        const userId = req.user.id;
        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: "Event not found" });

        const totalPrice = event.price * quantity;
        const ticketCode = 'TICK-' + crypto.randomBytes(4).toString('hex').toUpperCase();

        const newTicket = await Ticket.create({
            userId, eventId, quantity, totalPrice, ticketCode
        });
        res.status(201).json({ message: "Tickets booked successfully!", ticket: newTicket });
    } catch (error) {
        res.status(500).json({ message: "Error booking ticket", error: error.message });
    }
};

// 2. Create Razorpay Order for Event
exports.createEventOrder = async (req, res) => {
    try {
        const { eventId, quantity } = req.body;
        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: "Event not found" });

        const totalPrice = event.price * quantity;
        
        // USD to INR Conversion
        const exchangeRate = 83;
        const amountInINR = Math.round(totalPrice * exchangeRate * 100);

        const options = {
            amount: amountInINR,
            currency: "INR",
            receipt: `receipt_event_${eventId}`,
        };

        const order = await razorpay.orders.create(options);
        
        res.status(200).json({
            order_id: order.id,
            amount: order.amount,
            currency: order.currency,
            key_id: process.env.RAZORPAY_KEY_ID,
            totalPrice // Send the USD price back for the ticket record
        });
    } catch (error) {
        res.status(500).json({ message: "Error creating event order", error: error.message });
    }
};

// 3. Verify Event Payment & Trigger Socket
exports.verifyEventPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, eventId, quantity, totalPrice } = req.body;

        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(sign.toString()).digest("hex");

        if (razorpay_signature === expectedSign) {
            // Payment is successful, create the ticket
            const ticketCode = 'TICK-' + crypto.randomBytes(4).toString('hex').toUpperCase();
            const newTicket = await Ticket.create({
                userId: req.user.id,
                eventId,
                quantity,
                totalPrice,
                ticketCode
            });

            // ==========================================
            // SOCKET.IO REAL-TIME NOTIFICATION
            // ==========================================
            try {
                const populatedTicket = await Ticket.findById(newTicket._id)
                    .populate('eventId', 'name')
                    .populate('userId', 'name');
                
                const io = req.app.get('socketio');
                
                if (io && populatedTicket) {
                    io.emit('newEventBooking', {
                        message: "New Event Ticket Booked!",
                        event: populatedTicket.eventId?.name || "Unknown Event",
                        user: populatedTicket.userId?.name || "A guest",
                        quantity: populatedTicket.quantity,
                        date: new Date().toLocaleTimeString()
                    });
                    console.log("🔔 Event booking notification sent to Admin!");
                }
            } catch (socketErr) {
                console.error("Socket Error:", socketErr);
            }
            // ==========================================

            res.status(200).json({ message: "Payment verified!", success: true, ticket: newTicket });
        } else {
            res.status(400).json({ message: "Invalid signature", success: false });
        }
    } catch (error) {
        res.status(500).json({ message: "Error verifying payment", error: error.message });
    }
};

// 4. Get My Tickets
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