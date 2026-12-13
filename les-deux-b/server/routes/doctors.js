import { Router } from "express";
import Doctor from "../models/Doctor.js";

const r = Router();

r.get("/", async (req, res, next) => {
  try { res.json(await Doctor.find().sort({ name: 1 })); } catch (e) { next(e); }
});

r.post("/", async (req, res, next) => {
  try { res.status(201).json(await Doctor.create(req.body)); } catch (e) { next(e); }
});

r.put("/:id", async (req, res, next) => {
  try {
    res.json(await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }));
  } catch (e) { next(e); }
});

r.delete("/:id", async (req, res, next) => {
  try { await Doctor.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
});

export default r;
