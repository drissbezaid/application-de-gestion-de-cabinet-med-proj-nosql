// =====================================================================
//  Les Deux B — création de la base MongoDB (vide)
//  Lancer :  mongosh database/init-db.js
//  ou copier-coller dans l'onglet "Mongosh" de MongoDB Compass
// =====================================================================

db = db.getSiblingDB("les_deux_b");

// On repart de zéro à chaque exécution
db.dropDatabase();

// ---------------------------------------------------------------------
// 1. patients  — l'historique médical est EMBARQUÉ (sous-documents)
// ---------------------------------------------------------------------
db.createCollection("patients", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["firstName", "lastName", "email"],
      properties: {
        firstName: { bsonType: "string", description: "prénom obligatoire" },
        lastName: { bsonType: "string", description: "nom obligatoire" },
        email: { bsonType: "string", description: "email = identifiant de connexion" },
        birthDate: { bsonType: "date" },
        gender: { enum: ["F", "M"] },
        phone: { bsonType: "string" },
        bloodType: { bsonType: "string" },
        medicalHistory: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["date", "condition", "doctorId"],
            properties: {
              _id: { bsonType: "objectId" },
              doctorId: { bsonType: "objectId", description: "médecin qui a fait le traitement" },
              date: { bsonType: "date" },
              condition: { bsonType: "string" },
              treatment: { bsonType: "string" },
              notes: { bsonType: "string" }
            }
          }
        }
      }
    }
  },
  validationLevel: "moderate"
});

// ---------------------------------------------------------------------
// 2. doctors
// ---------------------------------------------------------------------
db.createCollection("doctors", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "specialty", "email"],
      properties: {
        name: { bsonType: "string" },
        specialty: {
          enum: ["Médecine générale", "Cardiologie", "Dermatologie", "Endocrinologie", "Gastro-entérologie",
                 "Gynécologie", "Neurologie", "Ophtalmologie", "ORL", "Pédiatrie", "Pneumologie",
                 "Psychiatrie", "Radiologie", "Rhumatologie", "Urologie", "Chirurgie générale"]
        },
        email: { bsonType: "string" },
        phone: { bsonType: "string" },
        status: { enum: ["online", "pause", "rdv", "offline"], description: "statut du médecin connecté" },
        lastSeen: { bsonType: "date" }
      }
    }
  },
  validationLevel: "moderate"
});

// ---------------------------------------------------------------------
// 3. appointments — RÉFÉRENCES vers patients et doctors
// ---------------------------------------------------------------------
db.createCollection("appointments", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["patientId", "doctorId", "date", "time"],
      properties: {
        patientId: { bsonType: "objectId" },
        doctorId: { bsonType: "objectId" },
        date: { bsonType: "date" },
        time: { bsonType: "string" },
        reason: { bsonType: "string" },
        status: { enum: ["prévu", "terminé", "annulé"] }
      }
    }
  },
  validationLevel: "moderate"
});

// ---------------------------------------------------------------------
// 4. prescriptions — références + médicaments EMBARQUÉS
// ---------------------------------------------------------------------
db.createCollection("prescriptions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["patientId", "doctorId", "medications"],
      properties: {
        patientId: { bsonType: "objectId" },
        doctorId: { bsonType: "objectId" },
        date: { bsonType: "date" },
        medications: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["name"],
            properties: {
              name: { bsonType: "string" },
              dosage: { bsonType: "string" },
              duration: { bsonType: "string" }
            }
          }
        }
      }
    }
  },
  validationLevel: "moderate"
});

// ---------------------------------------------------------------------
// 5. users — comptes de connexion (mot de passe haché par le serveur)
//    admin = organisation, doctor = médecin, patient = patient
// ---------------------------------------------------------------------
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["email", "password", "role"],
      properties: {
        email: { bsonType: "string" },
        password: { bsonType: "string", description: "hachage bcrypt, jamais le mot de passe en clair" },
        role: { enum: ["admin", "doctor", "patient"] },
        doctorId: { bsonType: "objectId" },
        patientId: { bsonType: "objectId" }
      }
    }
  },
  validationLevel: "moderate"
});

// ---------------------------------------------------------------------
// Index (recherches fréquentes)
// ---------------------------------------------------------------------
db.users.createIndex({ email: 1 }, { unique: true }); // un email = un seul compte
db.patients.createIndex({ lastName: 1, firstName: 1 });
db.patients.createIndex({ "medicalHistory.doctorId": 1 }); // index sur un champ de sous-document
db.appointments.createIndex({ doctorId: 1, date: 1 });
db.appointments.createIndex({ patientId: 1 });
db.prescriptions.createIndex({ patientId: 1 });

print("Base les_deux_b créée : " + db.getCollectionNames().join(", "));
print("Le compte administrateur sera créé au premier démarrage du serveur (voir server/.env).");
