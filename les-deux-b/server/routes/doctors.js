import { Router } from "express";
import bcrypt from "bcryptjs";
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import { requireAuth, requireOrg, requireAdmin } from "../middleware/auth.js";
import { SPECIALTIES, ONLINE_TIMEOUT_MS } from "../constants.js";

const r = Router();
r.use(requireAuth, requireOrg);

// Un médecin est « connecté » s'il n'est pas hors ligne et a donné signe de vie récemment
const withPresence = (d) => {
  const o = d.toObject();
  o.connected = o.status !== "offline" && o.lastSeen && Date.now() - new Date(o.lastSeen).getTime() < ONLINE_TIMEOUT_MS;
  if (!o.connected) o.status = "offline";
  return o;
};

// Liste des spécialités (pour la liste déroulante)
r.get("/specialties", (req, res) => res.json(SPECIALTIES));

r.get("/", async (req, res, next) => {
  try { res.json((await Doctor.find().sort({ name: 1 })).map(withPresence)); } catch (e) { next(e); }
});

// Ajouter un médecin = créer son compte organisation (admin uniquement)
r.post("/", requireAdmin, async (req, res, next) => {
  try {
    const { password, ...data } = req.body;
    if (!data.email || !password) return res.status(400).json({ error: "Email et mot de passe obligatoires" });
    if (password.length < 6) return res.status(400).json({ error: "Le mot de passe doit faire au moins 6 caractères" });
    if (await User.exists({ email: data.email.toLowerCase().trim() }))
      return res.status(400).json({ error: "Cet email est déjà utilisé" });

    const doctor = await Doctor.create({ ...data, status: "offline" });
    await User.create({ email: doctor.email, password: await bcrypt.hash(password, 10), role: "doctor", doctorId: doctor._id });
    res.status(201).json(withPresence(doctor));
  } catch (e) { next(e); }
});

r.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    const { password, status, lastSeen, connected, ...data } = req.body;
    const d = await Doctor.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (d && data.email) await User.updateOne({ doctorId: d._id }, { email: d.email }); // l'email reste l'identifiant
    res.json(withPresence(d));
  } catch (e) { next(e); }
});

// Supprimer un médecin supprime aussi son compte
r.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    await Doctor.findByIdAndDelete(req.params.id);
    await User.deleteOne({ doctorId: req.params.id });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default r;
