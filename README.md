# Port de Plaisance Russell

Application web et API REST pour la gestion du Port de Plaisance Russell : utilisateurs, catways (postes d'amarrage) et réservations.

## Stack technique

- **Node.js** + **Express**
- **MongoDB** + **Mongoose**
- **EJS** + **Bootstrap 5**
- **JWT** (cookie httpOnly) pour l'authentification
- **Swagger UI** sur `/api-docs`

## Prérequis

- Node.js 18 ou supérieur
- MongoDB en cours d'exécution (local ou distant)

## Installation

```bash
# Cloner le dépôt et installer les dépendances
npm install

# Copier la configuration d'environnement
cp .env.example .env

# Modifier .env si nécessaire (MONGODB_URI, JWT_SECRET, etc.)

# Initialiser la base de données avec les données de démonstration
npm run seed

# Démarrer le serveur
npm start
```

Pour le développement avec rechargement automatique :

```bash
npm run dev
```

## Accès

- **Interface web** : http://localhost:3000
- **Documentation API** : http://localhost:3000/api-docs

### Compte administrateur (après seed)

| Champ | Valeur |
|-------|--------|
| E-mail | `admin@port-russell.fr` |
| Mot de passe | `Admin123!` |

## Routes API

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/login` | Connexion (JWT en cookie) |
| GET | `/logout` | Déconnexion |
| GET/POST | `/users` | Liste / création utilisateurs |
| GET/PUT/DELETE | `/users/:email` | CRUD utilisateur par e-mail |
| GET/POST | `/catways` | Liste / création catways |
| GET/PUT/DELETE | `/catways/:id` | CRUD catway (`:id` = catwayNumber) |
| GET/POST/PUT | `/catways/:id/reservations` | Réservations d'un catway |
| GET/DELETE | `/catway/:id/reservations/:idReservation` | Détail / suppression réservation |

Toutes les routes API (sauf `POST /login`) nécessitent une authentification JWT via cookie ou en-tête `Authorization: Bearer <token>`.

## Structure du projet

```
config/         Connexion MongoDB
controllers/    Logique métier
middleware/     Auth JWT, gestion erreurs
models/         Schémas Mongoose
routes/api/     Routes REST
routes/web/     Routes interface EJS
views/          Templates EJS
swagger/        Configuration Swagger
scripts/        Script de seed
public/         Fichiers statiques
```

## Licence

ISC
