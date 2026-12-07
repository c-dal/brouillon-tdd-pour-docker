const sendError = require("../utils/sendError");
const BookingEntry = require("../models/Booking");

async function getHistory(req, res) {
    try {
        const bookings = await BookingEntry.find({ userId: req.user.userId });
        return res.status(200).json(bookings);
    } catch (error) {
        return sendError(
            res,
            500,
            "FETCH_FAILED",
            "Impossible to fetch your booking history.",
        );
    }
}

module.exports = { getHistory };
