import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    specialty: { type: String, trim: true },
    phone: String
  },
  { timestamps: true }
);

export default mongoose.model("Doctor", doctorSchema);
