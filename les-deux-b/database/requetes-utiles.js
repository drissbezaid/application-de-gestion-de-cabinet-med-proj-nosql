// Requêtes à montrer à la prof (mongosh ou onglet Mongosh de Compass)
use("les_deux_b");

// Tout le dossier d'un patient en une seule lecture (historique embarqué)
db.patients.findOne({ lastName: "NomDuPatient" });

// Ajouter un antécédent (sous-document) à un patient
db.patients.updateOne(
  { lastName: "NomDuPatient" },
  { $push: { medicalHistory: { _id: new ObjectId(), date: new Date("2026-12-01"), condition: "Grippe", treatment: "Repos" } } }
);

// Patients ayant un antécédent donné (requête dans les sous-documents)
db.patients.find({ "medicalHistory.condition": "Grippe" });

// Retirer un antécédent
db.patients.updateOne(
  { lastName: "NomDuPatient" },
  { $pull: { medicalHistory: { condition: "Grippe" } } }
);

// Rendez-vous avec le nom du patient et du médecin (jointure $lookup)
db.appointments.aggregate([
  { $lookup: { from: "patients", localField: "patientId", foreignField: "_id", as: "patient" } },
  { $lookup: { from: "doctors", localField: "doctorId", foreignField: "_id", as: "doctor" } },
  { $unwind: "$patient" },
  { $unwind: "$doctor" },
  { $project: { date: 1, time: 1, status: 1, patient: "$patient.lastName", doctor: "$doctor.name" } },
  { $sort: { date: 1, time: 1 } }
]);

// Nombre de rendez-vous par médecin
db.appointments.aggregate([
  { $group: { _id: "$doctorId", total: { $sum: 1 } } },
  { $lookup: { from: "doctors", localField: "_id", foreignField: "_id", as: "doctor" } },
  { $project: { _id: 0, doctor: { $first: "$doctor.name" }, total: 1 } }
]);

// Nombre d'antécédents par patient (taille du tableau embarqué)
db.patients.aggregate([
  { $project: { nom: { $concat: ["$firstName", " ", "$lastName"] }, antecedents: { $size: { $ifNull: ["$medicalHistory", []] } } } }
]);

// Historique d'un patient avec le nom du médecin de chaque traitement
db.patients.aggregate([
  { $match: { lastName: "NomDuPatient" } },
  { $unwind: "$medicalHistory" },
  { $lookup: { from: "doctors", localField: "medicalHistory.doctorId", foreignField: "_id", as: "doc" } },
  { $project: { _id: 0, date: "$medicalHistory.date", condition: "$medicalHistory.condition", medecin: { $first: "$doc.name" } } },
  { $sort: { date: -1 } }
]);

// Nombre de traitements réalisés par chaque médecin (tous patients confondus)
db.patients.aggregate([
  { $unwind: "$medicalHistory" },
  { $group: { _id: "$medicalHistory.doctorId", traitements: { $sum: 1 } } },
  { $lookup: { from: "doctors", localField: "_id", foreignField: "_id", as: "doc" } },
  { $project: { _id: 0, medecin: { $first: "$doc.name" }, traitements: 1 } }
]);

// Médecins actuellement connectés
db.doctors.find({ status: { $ne: "offline" } }, { name: 1, specialty: 1, status: 1 });

// Comptes par rôle
db.users.aggregate([{ $group: { _id: "$role", total: { $sum: 1 } } }]);
