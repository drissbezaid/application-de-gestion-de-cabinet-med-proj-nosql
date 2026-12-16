import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "./models/User.js";
import auth from "./routes/auth.js";
import me from "./routes/me.js";
import patients from "./routes/patients.js";
import doctors from "./routes/doctors.js";
import appointments from "./routes/appointments.js";
import prescriptions from "./routes/prescriptions.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", auth);                  // connexion, déconnexion, statut médecin
app.use("/api/me", me);                      // espace patient (lecture seule)
app.use("/api/patients", patients);          // organisation
app.use("/api/doctors", doctors);            // organisation
app.use("/api/appointments", appointments);  // organisation
app.use("/api/prescriptions", prescriptions);// organisation

// Erreurs (validation Mongoose, id invalide, email en double…)
app.use((err, req, res, next) => {
  console.error(err.message);
  if (err.code === 11000) return res.status(400).json({ error: "Cet email est déjà utilisé" });
  res.status(400).json({ error: err.message });
});

// Crée le compte administrateur de l'organisation au premier démarrage
async function ensureAdmin() {
  if (await User.exists({ role: "admin" })) return;
  const email = (process.env.ADMIN_EMAIL || "admin@lesdeuxb.ma").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "admin123";
  await User.create({ email, password: await bcrypt.hash(password, 10), role: "admin" });
  console.log(`Compte administrateur créé : ${email} / ${password}`);
}

const PORT = process.env.PORT || 5000;
const URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/les_deux_b";

mongoose
  .connect(URI)
  .then(async () => {
    console.log("MongoDB connecté :", URI);
    await ensureAdmin();
    app.listen(PORT, () => console.log(`API sur http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Connexion MongoDB impossible :", err.message);
    process.exit(1);
  });
