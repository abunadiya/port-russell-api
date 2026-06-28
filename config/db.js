const mongoose = require('mongoose');

/**
 * Établit la connexion à la base de données MongoDB via Mongoose.
 * @returns {Promise<typeof mongoose>} Instance Mongoose connectée
 * @throws {Error} Si la connexion échoue
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('La variable d\'environnement MONGODB_URI est manquante.');
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connecté : ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Erreur de connexion MongoDB : ${error.message}`);
    throw error;
  }
}

module.exports = connectDB;
