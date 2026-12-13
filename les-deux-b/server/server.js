import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import patients from "./routes/patients.js";
import doctors from "./routes/doctors.js";
import appointments from "./routes/appointments.js";
import prescriptions from "./routes/prescriptions.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/patients", patients);
app.use("/api/doctors", doctors);
app.use("/api/appointments", appointments);
app.use("/api/prescriptions", prescriptions);

// Erreurs (validation Mongoose, id invalide…)
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(400).json({ error: err.message });
});

const PORT = process.env.PORT || 5000;
const URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/les_deux_b";

mongoose
  .connect(URI)
  .then(() => {
    console.log("MongoDB connecté :", URI);
    app.listen(PORT, () => console.log(`API sur http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Connexion MongoDB impossible :", err.message);
    process.exit(1);
  });
