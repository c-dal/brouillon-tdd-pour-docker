const mongoose = require("mongoose");
const sendError = require("../utils/sendError");
const Booking = require("../models/Booking");
const Room = require("../models/Room");

function parseRange(roomId, startDate, endDate) {
  if (!roomId || !startDate || !endDate) {
    return null;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  return { roomId, start, end };
}

async function findRoomAndConflict(roomId, start, end) {
  if (!mongoose.Types.ObjectId.isValid(roomId)) {
    return { errorStatus: 400, errorMessage: "Invalid room" };
  }

  if (end <= start) {
    return { errorStatus: 400, errorMessage: "End date must be after start date" };
  }

  if (start < new Date()) {
    return { errorStatus: 400, errorMessage: "Reservations cannot be created in the past" };
  }

  const room = await Room.findById(roomId);
  if (!room) {
    return { errorStatus: 404, errorMessage: "Room not found" };
  }

  const conflict = await Booking.findOne({
    room_id: roomId,
    status: { $ne: "Annulée" },
    start_date: { $lt: end },
    end_date: { $gt: start },
  });

  if (conflict) {
    return { errorStatus: 409, errorMessage: "Room is unavailable for this time range" };
  }

  return { room };
}

async function checkAvailability(req, res) {
  const range = parseRange(req.query.roomId, req.query.startDate, req.query.endDate);

  if (!range) {
    return sendError(res, 400, "A valid room, start date and end date are required");
  }

  try {
    const result = await findRoomAndConflict(range.roomId, range.start, range.end);

    if (result.errorStatus) {
      return sendError(res, result.errorStatus, result.errorMessage);
    }

    return res.json({ available: true });
  } catch (error) {
    console.error("Availability error:", error);
    return sendError(res, 500, "Availability check failed");
  }
}

async function createBooking(req, res) {
  const range = parseRange(req.body.roomId, req.body.startDate, req.body.endDate);

  if (!range) {
    return sendError(res, 400, "A valid room, start date and end date are required");
  }

  try {
    const result = await findRoomAndConflict(range.roomId, range.start, range.end);

    if (result.errorStatus) {
      return sendError(res, result.errorStatus, result.errorMessage);
    }

    const booking = await Booking.create({
      room_id: range.roomId,
      user_id: req.user.id,
      start_date: range.start,
      end_date: range.end,
      status: "Confirmée",
    });

    await booking.populate("room_id", "name capacity services");
    return res.status(201).json({ booking });
  } catch (error) {
    if (error?.code === 11000) {
      return sendError(res, 409, "Room is unavailable for this time range");
    }

    console.error("Booking creation error:", error);
    return sendError(res, 500, "Booking failed");
  }
}

async function cancelBooking(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.bookingId)) {
    return sendError(res, 404, "NOT_FOUND", "Booking not found in your history.");
  }

  try {
    const booking = await Booking.findOneAndUpdate({
      _id: req.params.bookingId,
      user_id: req.user.id,
      status: { $ne: "Annulée" },
    }, { $set: { status: "Annulée" } }, { new: true })
      .populate("room_id", "name capacity services");

    if (!booking) {
      return sendError(res, 404, "NOT_FOUND", "Booking not found in your history.");
    }

    return res.status(200).json(booking);
  } catch (error) {
    console.error("Booking cancellation error:", error);
    return sendError(res, 500, "CANCEL_FAILED", "Impossible to cancel the reservation.");
  }
}

module.exports = { cancelBooking, checkAvailability, createBooking };
