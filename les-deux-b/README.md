# Les Deux B — Gestion de cabinet médical (MongoDB)

Application MERN : **MongoDB + Express + React (Vite) + Node**.

## Modélisation NoSQL

| Collection      | Choix de modélisation                                                             |
| --------------- | --------------------------------------------------------------------------------- |
| `patients`      | Historique médical **embarqué** (`medicalHistory: [sous-documents]`)              |
| `doctors`       | Document simple                                                                   |
| `appointments`  | **Références** vers `patients` et `doctors` (`populate()` côté API)               |
| `prescriptions` | Références patient/médecin + liste de médicaments **embarquée**                   |

- L'historique est lu en même temps que le patient (une seule requête) ; ajout avec `$push`, retrait avec `$pull`.
- Les rendez-vous et ordonnances sont des collections séparées, car ils grandissent sans limite et sont consultés seuls.
- Quand on supprime un patient, ses rendez-vous et ordonnances sont supprimés avec lui.

## Lancer le projet

Prérequis : Node 20+ et MongoDB qui tourne sur `127.0.0.1:27017`.

```bash
# 1. API
cd server
npm install
cp .env.example .env
npm run seed      # données de démo (efface la base les_deux_b)
npm run dev       # http://localhost:5000

# 2. Interface (dans un autre terminal)
cd client
npm install
npm run dev       # http://localhost:5173 (les appels /api passent par le proxy Vite)
```

## API

| Méthode | Route                              | Rôle                          |
| ------- | ---------------------------------- | ----------------------------- |
| GET/POST | `/api/patients`                   | Liste / création              |
| GET/PUT/DELETE | `/api/patients/:id`         | Détail / modification / suppression |
| POST    | `/api/patients/:id/history`        | Ajout d'un antécédent (`$push`) |
| DELETE  | `/api/patients/:id/history/:hid`   | Retrait d'un antécédent (`$pull`) |
| GET/POST | `/api/doctors`                    | Liste / création              |
| PUT/DELETE | `/api/doctors/:id`              | Modification / suppression    |
| GET/POST | `/api/appointments`               | Liste (avec `populate`) / création |
| PATCH/DELETE | `/api/appointments/:id`       | Changement de statut / suppression |
| GET/POST | `/api/prescriptions`              | Liste / création              |
| DELETE  | `/api/prescriptions/:id`           | Suppression                   |
