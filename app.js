require('dotenv').config();

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const apiRoutes = require('./routes/api/index');
const webRoutes = require('./routes/web/indexRouter');
const { setupSwagger } = require('./swagger/swagger');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

setupSwagger(app);

// Les routes web sont montées en premier pour que la navigation
// navigateur (Accept: text/html) affiche les pages EJS ; les requêtes
// API (JSON) sont transmises au routeur API via deferToApiUnlessWeb.
app.use(webRoutes);
app.use(apiRoutes);

app.use((req, res) => {
  if (req.accepts('html')) {
    return res.status(404).render('error', {
      title: 'Page introuvable',
      message: 'La page demandée n\'existe pas.',
      statusCode: 404
    });
  }

  return res.status(404).json({ message: 'Ressource introuvable.' });
});

app.use(errorHandler);

/**
 * Démarre le serveur Express après connexion à MongoDB.
 */
async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${PORT}`);
      console.log(`Documentation API : http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error('Impossible de démarrer le serveur :', error.message);
    process.exit(1);
  }
}

startServer();

module.exports = app;
