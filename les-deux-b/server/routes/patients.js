import { Router } from "express";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import Prescription from "../models/Prescription.js";

const r = Router();

// Liste
r.get("/", async (req, res, next) => {
  try { res.json(await Patient.find().sort({ lastName: 1 })); } catch (e) { next(e); }
});

// Un patient (avec tout son historique embarqué)
r.get("/:id", async (req, res, next) => {
  try {
    const p = await Patient.findById(req.params.id);
    p ? res.json(p) : res.status(404).json({ error: "Patient introuvable" });
  } catch (e) { next(e); }
});

// Création
r.post("/", async (req, res, next) => {
  try { res.status(201).json(await Patient.create(req.body)); } catch (e) { next(e); }
});

// Modification
r.put("/:id", async (req, res, next) => {
  try {
    res.json(await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }));
  } catch (e) { next(e); }
});

// Suppression (+ ses rendez-vous et ordonnances)
r.delete("/:id", async (req, res, next) => {
  try {
    await Patient.findByIdAndDelete(req.params.id);
    await Appointment.deleteMany({ patientId: req.params.id });
    await Prescription.deleteMany({ patientId: req.params.id });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Historique médical : ajout d'un sous-document ($push)
r.post("/:id/history", async (req, res, next) => {
  try {
    const p = await Patient.findByIdAndUpdate(
      req.params.id,
      { $push: { medicalHistory: req.body } },
      { new: true, runValidators: true }
    );
    res.status(201).json(p);
  } catch (e) { next(e); }
});

// Historique médical : retrait d'un sous-document ($pull)
r.delete("/:id/history/:hid", async (req, res, next) => {
  try {
    const p = await Patient.findByIdAndUpdate(
      req.params.id,
      { $pull: { medicalHistory: { _id: req.params.hid } } },
      { new: true }
    );
    res.json(p);
  } catch (e) { next(e); }
});

export default r;
