import { Router } from "express";
import Prescription from "../models/Prescription.js";

const r = Router();

r.get("/", async (req, res, next) => {
  try {
    res.json(
      await Prescription.find()
        .populate("patientId", "firstName lastName")
        .populate("doctorId", "name specialty")
        .sort({ date: -1 })
    );
  } catch (e) { next(e); }
});

r.post("/", async (req, res, next) => {
  try { res.status(201).json(await Prescription.create(req.body)); } catch (e) { next(e); }
});

r.delete("/:id", async (req, res, next) => {
  try { await Prescription.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
});

export default r;
