// Données de démonstration : npm run seed (efface puis remplit la base)
// Tous les comptes créés ici ont le mot de passe : demo123
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Patient from "./models/Patient.js";
import Doctor from "./models/Doctor.js";
import Appointment from "./models/Appointment.js";
import Prescription from "./models/Prescription.js";
import User from "./models/User.js";

const URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/les_deux_b";
await mongoose.connect(URI);

await Promise.all([Patient, Doctor, Appointment, Prescription, User].map((m) => m.deleteMany({})));

const hash = await bcrypt.hash("demo123", 10);
const adminEmail = (process.env.ADMIN_EMAIL || "admin@lesdeuxb.ma").toLowerCase();
await User.create({ email: adminEmail, password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin123", 10), role: "admin" });

const [benali, martin, haddad] = await Doctor.insertMany([
  { name: "Dr Yasmine Benali", specialty: "Médecine générale", email: "y.benali@lesdeuxb.ma", phone: "0600000001" },
  { name: "Dr Paul Martin", specialty: "Cardiologie", email: "p.martin@lesdeuxb.ma", phone: "0600000002" },
  { name: "Dr Karim Haddad", specialty: "Pédiatrie", email: "k.haddad@lesdeuxb.ma", phone: "0600000003" }
]);

const [sara, lucas, nadia] = await Patient.insertMany([
  {
    firstName: "Sara", lastName: "Amrani", email: "sara.amrani@mail.com", birthDate: "1990-04-12", gender: "F",
    phone: "0611111111", bloodType: "A+",
    medicalHistory: [
      { date: "2023-02-10", condition: "Angine", treatment: "Amoxicilline", notes: "Guérie en 7 jours", doctorId: benali._id },
      { date: "2024-09-05", condition: "Migraine", treatment: "Paracétamol", doctorId: benali._id }
    ]
  },
  {
    firstName: "Lucas", lastName: "Bernard", email: "lucas.bernard@mail.com", birthDate: "1975-11-30", gender: "M",
    phone: "0622222222", bloodType: "O-",
    medicalHistory: [{ date: "2022-06-18", condition: "Hypertension", treatment: "Amlodipine 5 mg", notes: "Suivi trimestriel", doctorId: martin._id }]
  },
  {
    firstName: "Nadia", lastName: "Cherif", email: "nadia.cherif@mail.com", birthDate: "2018-07-03", gender: "F",
    phone: "0633333333", bloodType: "B+", medicalHistory: []
  }
]);

// Un compte de connexion par médecin et par patient
await User.insertMany([
  ...[benali, martin, haddad].map((d) => ({ email: d.email, password: hash, role: "doctor", doctorId: d._id })),
  ...[sara, lucas, nadia].map((p) => ({ email: p.email, password: hash, role: "patient", patientId: p._id }))
]);

const day = (n) => new Date(Date.now() + n * 864e5);
await Appointment.insertMany([
  { patientId: sara._id, doctorId: benali._id, date: day(1), time: "09:30", reason: "Contrôle" },
  { patientId: lucas._id, doctorId: martin._id, date: day(3), time: "14:00", reason: "Suivi tension" },
  { patientId: nadia._id, doctorId: haddad._id, date: day(-2), time: "10:15", reason: "Vaccin", status: "terminé" }
]);

await Prescription.insertMany([
  {
    patientId: lucas._id, doctorId: martin._id, date: day(-30),
    medications: [{ name: "Amlodipine", dosage: "5 mg, 1/jour", duration: "3 mois" }]
  },
  {
    patientId: sara._id, doctorId: benali._id, date: day(-10),
    medications: [
      { name: "Paracétamol", dosage: "1 g, 3/jour", duration: "5 jours" },
      { name: "Ibuprofène", dosage: "400 mg si douleur", duration: "3 jours" }
    ]
  }
]);

console.log("Base remplie :", URI);
console.log(`Admin : ${adminEmail}  |  médecins et patients : mot de passe demo123`);
await mongoose.disconnect();
