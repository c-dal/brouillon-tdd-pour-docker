require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./app");
const Room = require("./models/Room");

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connexion à MongoDB réussie !");

    const rooms = [
      { name: "Salle A", capacity: 8, services: ["Projecteur"] },
      { name: "Salle B", capacity: 4, services: ["Whiteboard"] },
    ];

    const groupedRooms = await Room.aggregate([
      { $group: { _id: "$name", ids: { $push: "$_id" } } },
      { $match: { $expr: { $gt: [{ $size: "$ids" }, 1] } } },
    ]);

    for (const duplicate of groupedRooms) {
      await Room.deleteMany({ _id: { $in: duplicate.ids.slice(1) } });
    }

    await Room.init();

    await Promise.all(
      rooms.map((room) =>
        Room.updateOne(
          { name: room.name },
          { $set: room },
          { upsert: true },
        ),
      ),
    );

    console.log("Rooms seeded successfully!");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Erreur de démarrage :", error);
    process.exit(1);
  }
}

startServer();
