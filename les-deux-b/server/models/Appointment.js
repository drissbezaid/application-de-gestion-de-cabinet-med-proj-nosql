import mongoose from "mongoose";

// Références vers patients et doctors (pas d'embarquement)
const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    reason: String,
    status: { type: String, enum: ["prévu", "terminé", "annulé"], default: "prévu" }
  },
  { timestamps: true }
);

export default mongoose.model("Appointment", appointmentSchema);
