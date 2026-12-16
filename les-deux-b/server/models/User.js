import mongoose from "mongoose";

// Comptes de connexion
//  - admin   : l'organisation (accès complet)
//  - doctor  : un médecin de l'organisation (lié à un document doctors)
//  - patient : un patient (lié à un document patients, lecture seule de son dossier)
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // haché avec bcrypt, jamais en clair
    role: { type: String, enum: ["admin", "doctor", "patient"], required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient" }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
