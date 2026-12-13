import mongoose from "mongoose";

const medicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dosage: String,
    duration: String
  },
  { _id: false }
);

const prescriptionSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    date: { type: Date, default: Date.now },
    medications: { type: [medicationSchema], validate: (v) => v.length > 0 } // embarqués
  },
  { timestamps: true }
);

export default mongoose.model("Prescription", prescriptionSchema);
