
require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

  console.log("Connexion à MongoDB réussie !");
  console.log("Base utilisée :", mongoose.connection.name);
  console.log("Adresse MongoDB :", mongoose.connection.host);

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Erreur de démarrage :", error);
    process.exit(1);
  }
}

startServer();
