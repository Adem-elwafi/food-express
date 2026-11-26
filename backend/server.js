require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/database');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    console.log('MongoDB connecté avec succès');
    app.listen(PORT, () => {
      console.log(`Serveur FoodExpress démarré sur le port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Échec connexion MongoDB:', err.message);
    process.exit(1);
  });
