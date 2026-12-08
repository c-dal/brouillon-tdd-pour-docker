const sendError = require("../utils/sendError");
const Booking = require("../models/Booking");

async function getHistory(req, res) {
    try {
        const bookings = await Booking.find({ user_id: req.user.id })
            .populate("room_id", "name capacity services")
            .sort({ start_date: -1 });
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
