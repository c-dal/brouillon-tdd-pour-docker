const Room = require("../models/Room");

async function listRooms(req, res, next) {
  try {
    const rooms = await Room.find({}).sort({ name: 1 });
    return res.json({ rooms });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listRooms };
