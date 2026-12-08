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
  {
    name: "Salle D",
    capacity: 2,
    services: ["Écran", "Visioconférence"],
  },
  {
    name: "Salle E",
    capacity: 6,
    services: ["Tableau blanc", "Projecteur", "Prises électriques"],
  },
  {
    name: "Salle F",
    capacity: 10,
    services: ["Visioconférence", "Microphone", "Haut-parleurs"],
  },
  {
    name: "Salle G",
    capacity: 16,
    services: ["Projecteur", "Tableau blanc", "Climatisation"],
  },
  {
    name: "Salle H",
    capacity: 20,
    services: ["Écran", "Visioconférence", "Haut-parleurs"],
  },
  {
    name: "Salle I",
    capacity: 30,
    services: ["Projecteur", "Microphone", "Prises électriques"],
  },
  {
    name: "Salle J",
    capacity: 40,
    services: ["Visioconférence", "Tableau blanc", "Climatisation"],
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
