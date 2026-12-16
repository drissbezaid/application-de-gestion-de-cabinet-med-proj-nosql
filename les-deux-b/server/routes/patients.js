import { Router } from "express";
import bcrypt from "bcryptjs";
import Patient from "../models/Patient.js";
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";
import Prescription from "../models/Prescription.js";
import { requireAuth, requireOrg } from "../middleware/auth.js";

// Toutes les routes patients sont réservées à l'organisation
const r = Router();
r.use(requireAuth, requireOrg);

const withDoctors = (q) => q.populate("medicalHistory.doctorId", "name specialty");

// Liste
r.get("/", async (req, res, next) => {
  try { res.json(await withDoctors(Patient.find().sort({ lastName: 1 }))); } catch (e) { next(e); }
});

// Un patient
r.get("/:id", async (req, res, next) => {
  try {
    const p = await withDoctors(Patient.findById(req.params.id));
    p ? res.json(p) : res.status(404).json({ error: "Patient introuvable" });
  } catch (e) { next(e); }
});

// Création du dossier + du compte patient (email + mot de passe provisoire)
r.post("/", async (req, res, next) => {
  try {
    const { password, ...data } = req.body;
    if (!data.email || !password) return res.status(400).json({ error: "Email et mot de passe provisoire obligatoires" });
    if (password.length < 6) return res.status(400).json({ error: "Le mot de passe doit faire au moins 6 caractères" });
    if (await User.exists({ email: data.email.toLowerCase().trim() }))
      return res.status(400).json({ error: "Cet email est déjà utilisé" });

    const patient = await Patient.create(data);
    await User.create({ email: patient.email, password: await bcrypt.hash(password, 10), role: "patient", patientId: patient._id });
    res.status(201).json(patient);
  } catch (e) { next(e); }
});

// Modification (identité uniquement)
r.put("/:id", async (req, res, next) => {
  try {
    const { medicalHistory, password, ...data } = req.body;
    const p = await Patient.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (p && data.email) await User.updateOne({ patientId: p._id }, { email: p.email }); // l'email reste l'identifiant
    res.json(p);
  } catch (e) { next(e); }
});

// Suppression (+ compte, rendez-vous et ordonnances)
r.delete("/:id", async (req, res, next) => {
  try {
    await Patient.findByIdAndDelete(req.params.id);
    await User.deleteOne({ patientId: req.params.id });
    await Appointment.deleteMany({ patientId: req.params.id });
    await Prescription.deleteMany({ patientId: req.params.id });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Historique : ajout d'une fiche de traitement ($push)
// Un médecin connecté est enregistré automatiquement comme auteur du traitement.
r.post("/:id/history", async (req, res, next) => {
  try {
    const doctorId = req.user.role === "doctor" ? req.user.doctorId : req.body.doctorId;
    if (!doctorId) return res.status(400).json({ error: "Indiquez le médecin qui a réalisé le traitement" });
    const p = await withDoctors(
      Patient.findByIdAndUpdate(
        req.params.id,
        { $push: { medicalHistory: { ...req.body, doctorId } } },
        { new: true, runValidators: true }
      )
    );
    res.status(201).json(p);
  } catch (e) { next(e); }
});

// Historique : retrait d'une fiche ($pull)
r.delete("/:id/history/:hid", async (req, res, next) => {
  try {
    res.json(
      await withDoctors(
        Patient.findByIdAndUpdate(req.params.id, { $pull: { medicalHistory: { _id: req.params.hid } } }, { new: true })
      )
    );
  } catch (e) { next(e); }
});

export default r;
