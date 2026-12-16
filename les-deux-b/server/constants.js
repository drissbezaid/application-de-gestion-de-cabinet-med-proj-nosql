// Liste des spécialités proposées dans la liste déroulante
export const SPECIALTIES = [
  "Médecine générale",
  "Cardiologie",
  "Dermatologie",
  "Endocrinologie",
  "Gastro-entérologie",
  "Gynécologie",
  "Neurologie",
  "Ophtalmologie",
  "ORL",
  "Pédiatrie",
  "Pneumologie",
  "Psychiatrie",
  "Radiologie",
  "Rhumatologie",
  "Urologie",
  "Chirurgie générale"
];

// Statuts qu'un médecin connecté peut choisir
export const DOCTOR_STATUS = ["online", "pause", "rdv", "offline"];

// Au-delà de ce délai sans signe de vie, le médecin est considéré déconnecté
export const ONLINE_TIMEOUT_MS = 2 * 60 * 1000;
