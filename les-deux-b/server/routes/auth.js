import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import { signToken, requireAuth } from "../middleware/auth.js";
import { DOCTOR_STATUS } from "../constants.js";

const r = Router();

// Informations renvoyées à l'interface sur la personne connectée
async function profile(user) {
  const base = { id: user._id, email: user.email, role: user.role };
  if (user.role === "doctor") {
    const d = await Doctor.findById(user.doctorId);
    return { ...base, doctorId: user.doctorId, name: d?.name, specialty: d?.specialty, status: d?.status };
  }
  if (user.role === "patient") {
    const p = await Patient.findById(user.patientId);
    return { ...base, patientId: user.patientId, name: p ? `${p.firstName} ${p.lastName}` : "" };
  }
  return { ...base, name: "Administration" };
}

// Connexion : le même formulaire sert aux patients et à l'organisation
r.post("/login", async (req, res, next) => {
  try {
    const { email = "", password = "" } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: "Email ou mot de passe incorrect" });

    // Un médecin qui se connecte passe « en ligne »
    if (user.role === "doctor")
      await Doctor.findByIdAndUpdate(user.doctorId, { status: "online", lastSeen: new Date() });

    res.json({ token: signToken(user), user: await profile(user) });
  } catch (e) { next(e); }
});

// Qui suis-je ? (au rechargement de la page)
r.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ error: "Compte introuvable" });
    res.json(await profile(user));
  } catch (e) { next(e); }
});

// Déconnexion : le médecin passe « hors ligne »
r.post("/logout", requireAuth, async (req, res, next) => {
  try {
    if (req.user.role === "doctor") await Doctor.findByIdAndUpdate(req.user.doctorId, { status: "offline" });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Le médecin change son statut : online, pause, rdv
r.patch("/status", requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== "doctor") return res.status(403).json({ error: "Réservé aux médecins" });
    const { status } = req.body;
    if (!DOCTOR_STATUS.includes(status) || status === "offline")
      return res.status(400).json({ error: "Statut invalide" });
    const d = await Doctor.findByIdAndUpdate(req.user.doctorId, { status, lastSeen: new Date() }, { new: true });
    res.json({ status: d.status });
  } catch (e) { next(e); }
});

// Signe de vie envoyé par l'interface du médecin toutes les minutes
r.post("/heartbeat", requireAuth, async (req, res, next) => {
  try {
    if (req.user.role === "doctor") {
      const d = await Doctor.findById(req.user.doctorId);
      if (d) {
        d.lastSeen = new Date();
        if (d.status === "offline") d.status = "online";
        await d.save();
      }
    }
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default r;
