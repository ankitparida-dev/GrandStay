const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NON_LATIN_NAME = /[ぁ-ゟ゠-ヿ㐀-䶿一-鿿豈-﫿]/;

exports.getAllHotels = async (req, res) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 6 : Number(req.query.limit);
    const search = String(req.query.search || '').trim();

    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 50) {
        return res.status(400).json({ message: 'Page must be positive and limit must be between 1 and 50.' });
    }

    try {
        const query = {
            name: { $not: { $regex: NON_LATIN_NAME } },
            ...(search && {
                $or: [
                    { name: { $regex: escapeRegex(search), $options: 'i' } },
                    { location: { $regex: escapeRegex(search), $options: 'i' } },
                ],
            }),
        };

        const [hotels, totalHotels] = await Promise.all([
            Hotel.find(query)
                .sort({ name: 1, _id: 1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Hotel.countDocuments(query),
        ]);

        return res.status(200).json({
            hotels,
            totalPages: Math.max(1, Math.ceil(totalHotels / limit)),
            currentPage: page,
            totalHotels,
        });
    } catch (error) {
        console.error('Error fetching hotels from MongoDB:', error.message);
        return res.status(500).json({ message: 'Unable to load hotels right now.' });
    }
};

exports.getHotelById = async (req, res) => {
    try {
        const id = req.params.id;
        let hotel = mongoose.isValidObjectId(id)
            ? await Hotel.findById(id).lean()
            : null;

        if (!hotel) {
            hotel = await Hotel.findOne({ id }).lean();
        }

        if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
        return res.status(200).json(hotel);
    } catch (error) {
        console.error('Error fetching hotel from MongoDB:', error.message);
        return res.status(500).json({ message: 'Unable to load this hotel right now.' });
    }
};