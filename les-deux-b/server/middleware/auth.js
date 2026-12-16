import jwt from "jsonwebtoken";

const SECRET = () => process.env.JWT_SECRET || "dev-secret-a-changer";

export const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, doctorId: user.doctorId, patientId: user.patientId },
    SECRET(),
    { expiresIn: "8h" }
  );

// Vérifie le jeton envoyé dans l'en-tête Authorization: Bearer <jeton>
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Connexion requise" });
  try {
    req.user = jwt.verify(token, SECRET());
    next();
  } catch {
    res.status(401).json({ error: "Session expirée, reconnectez-vous" });
  }
}

// Réservé à l'organisation (administrateur ou médecin)
export function requireOrg(req, res, next) {
  if (req.user?.role === "admin" || req.user?.role === "doctor") return next();
  res.status(403).json({ error: "Accès réservé à l'organisation" });
}

// Réservé à l'administrateur
export function requireAdmin(req, res, next) {
  if (req.user?.role === "admin") return next();
  res.status(403).json({ error: "Accès réservé à l'administrateur" });
}

// Réservé au patient connecté
export function requirePatient(req, res, next) {
  if (req.user?.role === "patient") return next();
  res.status(403).json({ error: "Accès réservé aux patients" });
}
