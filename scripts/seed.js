require('dotenv').config();

const fs = require('fs');
const path = require('path');
const connectDB = require('../config/db');
const User = require('../models/User');
const Catway = require('../models/Catway');
const Reservation = require('../models/Reservation');

/**
 * Charge un fichier JSON depuis la racine du projet.
 * @param {string} filename - Nom du fichier JSON
 * @returns {Array} Données parsées
 */
function loadJson(filename) {
  const filePath = path.join(__dirname, '..', filename);
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
}

/**
 * Initialise la base de données avec les données de démonstration.
 */
async function seed() {
  try {
    await connectDB();

    console.log('Suppression des collections existantes...');
    await Promise.all([
      User.deleteMany({}),
      Catway.deleteMany({}),
      Reservation.deleteMany({})
    ]);

    const catwaysData = loadJson('catways.json');
    const reservationsData = loadJson('reservations.json');

    console.log(`Import de ${catwaysData.length} catways...`);
    await Catway.insertMany(catwaysData);

    const reservations = reservationsData.map((item) => ({
      catwayNumber: item.catwayNumber,
      clientName: item.clientName,
      boatName: item.boatName,
      startDate: new Date(item.startDate),
      endDate: new Date(item.endDate)
    }));

    console.log(`Import de ${reservations.length} réservations...`);
    await Reservation.insertMany(reservations);

    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@port-russell.fr';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin123!';
    const adminUsername = process.env.SEED_ADMIN_USERNAME || 'Administrateur';

    console.log('Création de l\'utilisateur administrateur...');
    await User.create({
      username: adminUsername,
      email: adminEmail,
      password: adminPassword
    });

    console.log('Seed terminé avec succès.');
    console.log(`Administrateur : ${adminEmail} / ${adminPassword}`);
    process.exit(0);
  } catch (error) {
    console.error('Erreur lors du seed :', error.message);
    process.exit(1);
  }
}

seed();
