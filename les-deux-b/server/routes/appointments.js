import { Router } from "express";
import Appointment from "../models/Appointment.js";

import { requireAuth, requireOrg } from "../middleware/auth.js";

// Réservé à l'organisation (le patient voit les siens via /api/me)
const r = Router();
r.use(requireAuth, requireOrg);

// populate() remplace les ids par le patient et le médecin
r.get("/", async (req, res, next) => {
  try {
    res.json(
      await Appointment.find()
        .populate("patientId", "firstName lastName")
        .populate("doctorId", "name specialty")
        .sort({ date: 1, time: 1 })
    );
  } catch (e) { next(e); }
});

r.post("/", async (req, res, next) => {
  try { res.status(201).json(await Appointment.create(req.body)); } catch (e) { next(e); }
});

// Changement de statut
r.patch("/:id", async (req, res, next) => {
  try {
    res.json(await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }));
  } catch (e) { next(e); }
});

r.delete("/:id", async (req, res, next) => {
  try { await Appointment.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
});

export default r;
