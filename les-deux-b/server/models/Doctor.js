import mongoose from "mongoose";
import { SPECIALTIES, DOCTOR_STATUS } from "../constants.js";

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    specialty: { type: String, enum: SPECIALTIES, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: String,
    status: { type: String, enum: DOCTOR_STATUS, default: "offline" }, // en ligne, en pause, en rendez-vous
    lastSeen: Date // dernier signe de vie de l'interface
  },
  { timestamps: true }
);

export default mongoose.model("Doctor", doctorSchema);
