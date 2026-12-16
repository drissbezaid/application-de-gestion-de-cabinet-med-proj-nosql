# Les Deux B — Gestion de cabinet médical (MongoDB)

Application MERN : **MongoDB + Express + React (Vite) + Node**.

## Modélisation NoSQL

| Collection      | Choix de modélisation                                                             |
| --------------- | --------------------------------------------------------------------------------- |
| `patients`      | Historique médical **embarqué** (`medicalHistory: [sous-documents]`)              |
| `doctors`       | Document simple                                                                   |
| `appointments`  | **Références** vers `patients` et `doctors` (`populate()` côté API)               |
| `prescriptions` | Références patient/médecin + liste de médicaments **embarquée**                   |
| `users`         | Comptes de connexion (email, mot de passe haché bcrypt, rôle) + référence patient ou médecin |

- L'historique est lu en même temps que le patient (une seule requête) ; ajout avec `$push`, retrait avec `$pull`.
- Les rendez-vous et ordonnances sont des collections séparées, car ils grandissent sans limite et sont consultés seuls.
- Quand on supprime un patient, ses rendez-vous et ordonnances sont supprimés avec lui (ainsi que son compte).
- Chaque fiche de l'historique contient `doctorId` : le médecin qui a réalisé le traitement (`populate("medicalHistory.doctorId")`).
- Les spécialités des médecins viennent d'une liste fixe (`server/constants.js`), affichée en liste déroulante.
- La base peut être créée à la main avec `mongosh database/init-db.js` (collections, validation `$jsonSchema`, index). `database/requetes-utiles.js` contient des requêtes de démonstration.

## Connexion et rôles

| Rôle | Qui | Droits |
|---|---|---|
| `admin` | l'organisation | tout ; seul à pouvoir créer, modifier ou supprimer un médecin |
| `doctor` | un médecin | patients, historique, rendez-vous, ordonnances ; choisit son statut : en ligne, en pause, en rendez-vous |
| `patient` | un patient | **uniquement son propre dossier, en lecture seule** |

- Un seul écran de connexion ; le serveur reconnaît le rôle à partir de l'email. Session : jeton **JWT** (8 h).
- Créer un patient crée son compte ; ajouter un médecin crée son compte organisation (email + mot de passe provisoire).
- Le compte administrateur est créé au premier démarrage du serveur à partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD` (`.env`), par défaut `admin@lesdeuxb.ma` / `admin123`.
- Un médecin connecté apparaît « Connecté » dans la page Médecins. Son interface envoie un signe de vie chaque minute ; sans signe de vie depuis 2 minutes ou après déconnexion, il passe « Hors ligne ».
- Données de démo (`npm run seed`) : admin ci-dessus ; médecins `y.benali@lesdeuxb.ma`, `p.martin@lesdeuxb.ma`, `k.haddad@lesdeuxb.ma` ; patients `sara.amrani@mail.com`, `lucas.bernard@mail.com`, `nadia.cherif@mail.com` ; mot de passe `demo123`.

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

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| POST | `/api/auth/login` | public | Connexion (renvoie le jeton) |
| GET | `/api/auth/me` | connecté | Personne connectée |
| POST | `/api/auth/logout` | connecté | Déconnexion (médecin → hors ligne) |
| PATCH | `/api/auth/status` | médecin | Changer son statut |
| POST | `/api/auth/heartbeat` | médecin | Signe de vie |
| GET | `/api/me/record` | patient | Son dossier, ses rendez-vous, ses ordonnances |
| GET/POST | `/api/patients` | organisation | Liste / création (avec compte) |
| GET/PUT/DELETE | `/api/patients/:id` | organisation | Détail / modification / suppression |
| POST | `/api/patients/:id/history` | organisation | Ajout d'une fiche de traitement (`$push`) |
| DELETE | `/api/patients/:id/history/:hid` | organisation | Retrait d'une fiche (`$pull`) |
| GET | `/api/doctors` | organisation | Liste avec présence |
| GET | `/api/doctors/specialties` | organisation | Liste des spécialités |
| POST | `/api/doctors` | admin | Création du médecin et de son compte |
| PUT/DELETE | `/api/doctors/:id` | admin | Modification / suppression |
| GET/POST | `/api/appointments` | organisation | Liste (avec `populate`) / création |
| PATCH/DELETE | `/api/appointments/:id` | organisation | Changement de statut / suppression |
| GET/POST | `/api/prescriptions` | organisation | Liste / création |
| DELETE | `/api/prescriptions/:id` | organisation | Suppression |
