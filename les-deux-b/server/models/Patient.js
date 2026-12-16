import mongoose from "mongoose";

// Sous-document embarqué : une entrée de l'historique médical (fiche de traitement)
const historySchema = new mongoose.Schema({
  date: { type: Date, required: true },
  condition: { type: String, required: true, trim: true },
  treatment: { type: String, trim: true },
  notes: { type: String, trim: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true } // médecin qui a fait le traitement
});

const patientSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    birthDate: Date,
    gender: { type: String, enum: ["F", "M"] },
    phone: String,
    bloodType: String,
    medicalHistory: [historySchema] // ← tableau de sous-documents embarqués
  },
  { timestamps: true }
);

export default mongoose.model("Patient", patientSchema);
