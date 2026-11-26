const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = () => process.env.JWT_SECRET || 'foodexpress_super_secret_jwt_key_2026';

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Accès non autorisé, jeton manquant.' });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET());
    } catch {
      return res.status(401).json({ message: 'Jeton invalide ou expiré.' });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Utilisateur introuvable.' });
    }

    // Rule #10: Un utilisateur désactivé ne peut plus accéder à son compte.
    if (!user.isActive) {
      return res.status(403).json({
        message: 'Votre compte a été désactivé. Contactez un administrateur.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { protect };
