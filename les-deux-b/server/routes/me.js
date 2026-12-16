import { Router } from "express";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import Prescription from "../models/Prescription.js";
import { requireAuth, requirePatient } from "../middleware/auth.js";

// Espace patient : uniquement SON dossier, en lecture seule (GET seulement)
const r = Router();
r.use(requireAuth, requirePatient);

r.get("/record", async (req, res, next) => {
  try {
    const id = req.user.patientId;
    const [patient, appointments, prescriptions] = await Promise.all([
      Patient.findById(id).populate("medicalHistory.doctorId", "name specialty"),
      Appointment.find({ patientId: id }).populate("doctorId", "name specialty").sort({ date: -1, time: -1 }),
      Prescription.find({ patientId: id }).populate("doctorId", "name specialty").sort({ date: -1 })
    ]);
    if (!patient) return res.status(404).json({ error: "Dossier introuvable" });
    res.json({ patient, appointments, prescriptions });
  } catch (e) { next(e); }
});

export default r;
