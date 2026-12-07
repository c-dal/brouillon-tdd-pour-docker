require("dotenv").config();

const mongoose = require("mongoose");
const Room = require("./models/Room");

const rooms = [
  {
    name: "Salle A",
    capacity: 8,
    services: ["Projecteur", "Visioconférence"],
  },
  {
    name: "Salle B",
    capacity: 4,
    services: ["Tableau blanc"],
  },
  {
    name: "Salle C",
    capacity: 12,
    services: ["Projecteur", "Microphone"],
  },
];

async function seedRooms() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await Promise.all(
      rooms.map((room) =>
        Room.updateOne(
          { name: room.name },
          { $set: room },
          { upsert: true },
        ),
      ),
    );

    console.log(`Seeded ${rooms.length} rooms.`);
  } catch (error) {
    console.error("Room seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedRooms();
