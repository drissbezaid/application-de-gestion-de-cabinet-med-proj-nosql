// Données de démonstration : node seed.js (efface puis remplit la base)
import "dotenv/config";
import mongoose from "mongoose";
import Patient from "./models/Patient.js";
import Doctor from "./models/Doctor.js";
import Appointment from "./models/Appointment.js";
import Prescription from "./models/Prescription.js";

const URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/les_deux_b";
await mongoose.connect(URI);

await Promise.all([Patient, Doctor, Appointment, Prescription].map((m) => m.deleteMany({})));

const [benali, martin, haddad] = await Doctor.insertMany([
  { name: "Dr Yasmine Benali", specialty: "Médecine générale", phone: "0600000001" },
  { name: "Dr Paul Martin", specialty: "Cardiologie", phone: "0600000002" },
  { name: "Dr Karim Haddad", specialty: "Pédiatrie", phone: "0600000003" }
]);

const [sara, lucas, nadia] = await Patient.insertMany([
  {
    firstName: "Sara", lastName: "Amrani", birthDate: "1990-04-12", gender: "F",
    phone: "0611111111", bloodType: "A+",
    medicalHistory: [
      { date: "2023-02-10", condition: "Angine", treatment: "Amoxicilline", notes: "Guérie en 7 jours" },
      { date: "2024-09-05", condition: "Migraine", treatment: "Paracétamol" }
    ]
  },
  {
    firstName: "Lucas", lastName: "Bernard", birthDate: "1975-11-30", gender: "M",
    phone: "0622222222", bloodType: "O-",
    medicalHistory: [{ date: "2022-06-18", condition: "Hypertension", treatment: "Amlodipine 5 mg", notes: "Suivi trimestriel" }]
  },
  { firstName: "Nadia", lastName: "Cherif", birthDate: "2018-07-03", gender: "F", phone: "0633333333", bloodType: "B+", medicalHistory: [] }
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
await mongoose.disconnect();
