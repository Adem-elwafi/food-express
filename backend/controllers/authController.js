const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = () => process.env.JWT_SECRET || 'foodexpress_super_secret_jwt_key_2026';
const JWT_EXPIRES = () => process.env.JWT_EXPIRES_IN || '7d';

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, JWT_SECRET(), {
    expiresIn: JWT_EXPIRES(),
  });
}

async function register(req, res, next) {
  try {
    const { nom, prenom, email, telephone, password, confirmation, requestRestaurateur } = req.body;

    if (!nom || !prenom || !email || !telephone || !password || !confirmation) {
      return res.status(400).json({ message: 'Tous les champs obligatoires doivent être renseignés.' });
    }

    const emailTrimmed = String(email).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(emailTrimmed)) {
      return res.status(400).json({ message: "L'adresse email est invalide." });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères.' });
    }

    if (password !== confirmation) {
      return res.status(400).json({ message: 'La confirmation ne correspond pas au mot de passe.' });
    }

    // Rule #1: Un email ne peut être associé qu'à un seul compte.
    const existing = await User.findOne({ email: emailTrimmed });
    if (existing) {
      return res.status(409).json({ message: 'Cette adresse email est déjà utilisée.' });
    }

    const wantsRestaurateur = requestRestaurateur === true;

    // Module 1 Rule: Le compte créé possède par défaut le rôle Client.
    const user = await User.create({
      nom: String(nom).trim(),
      prenom: String(prenom).trim(),
      email: emailTrimmed,
      telephone: String(telephone).trim(),
      password,
      role: 'client',
      restaurateurStatus: wantsRestaurateur ? 'pending' : 'none',
      isActive: true,
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: user.toJSON(),
      message: wantsRestaurateur
        ? 'Inscription réussie ! Votre demande de compte Restaurateur est en attente de validation par un administrateur.'
        : 'Inscription réussie',
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    // Rule #10: Un utilisateur désactivé ne peut plus accéder à son compte.
    if (!user.isActive) {
      return res.status(403).json({
        message: 'Votre compte a été désactivé. Contactez un administrateur.',
      });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: user.toJSON(),
      message: 'Connexion réussie',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
