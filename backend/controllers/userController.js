const User = require('../models/User');

async function getProfile(req, res) {
  res.json({ user: req.user.toJSON() });
}

async function updateProfile(req, res, next) {
  try {
    const { nom, prenom, telephone } = req.body;
    if (!nom || !prenom || !telephone) {
      return res.status(400).json({ message: 'Nom, prénom et téléphone sont requis.' });
    }

    req.user.nom = String(nom).trim();
    req.user.prenom = String(prenom).trim();
    req.user.telephone = String(telephone).trim();
    await req.user.save();

    res.json({
      user: req.user.toJSON(),
      message: 'Profil mis à jour avec succès',
    });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword, confirmation } = req.body;
    if (!currentPassword || !newPassword || !confirmation) {
      return res.status(400).json({ message: 'Tous les champs mot de passe sont requis.' });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' });
    }

    if (newPassword !== confirmation) {
      return res.status(400).json({ message: 'La confirmation ne correspond pas au nouveau mot de passe.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mot de passe actuel incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Mot de passe modifié avec succès' });
  } catch (err) {
    next(err);
  }
}

async function getAllUsers(req, res, next) {
  try {
    const { search } = req.query;
    const filter = {};
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ nom: rx }, { prenom: rx }, { email: rx }, { telephone: rx }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ data: users });
  } catch (err) {
    next(err);
  }
}

async function toggleUserActive(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable.' });
    }

    if (user._id.equals(req.user._id)) {
      return res.status(400).json({ message: 'Vous ne pouvez pas désactiver votre propre compte.' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      user: user.toJSON(),
      message: user.isActive ? 'Compte activé avec succès' : 'Compte désactivé avec succès',
    });
  } catch (err) {
    next(err);
  }
}

const VALID_ROLES = ['client', 'restaurateur', 'admin'];
const VALID_RESTAURATEUR_STATUSES = ['none', 'pending', 'approved', 'rejected'];

async function updateUserRole(req, res, next) {
  try {
    const { role, restaurateurStatus } = req.body || {};
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Rôle invalide (client, restaurateur ou admin requis).' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable.' });
    }

    if (user._id.equals(req.user._id)) {
      return res.status(400).json({ message: 'Vous ne pouvez pas modifier votre propre rôle.' });
    }

    user.role = role;
    if (restaurateurStatus && VALID_RESTAURATEUR_STATUSES.includes(restaurateurStatus)) {
      user.restaurateurStatus = restaurateurStatus;
    } else if (role === 'restaurateur') {
      user.restaurateurStatus = 'approved';
    } else if (role === 'client' && user.restaurateurStatus === 'pending') {
      user.restaurateurStatus = 'rejected';
    }

    await user.save();

    res.json({
      user: user.toJSON(),
      message: `Rôle mis à jour en ${role} avec succès`,
    });
  } catch (err) {
    next(err);
  }
}

async function reviewRestaurateurRequest(req, res, next) {
  try {
    const { action } = req.body || {};
    if (action !== 'approve' && action !== 'reject') {
      return res.status(400).json({ message: "Action invalide ('approve' ou 'reject' requis)." });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable.' });
    }

    if (action === 'approve') {
      user.role = 'restaurateur';
      user.restaurateurStatus = 'approved';
    } else {
      user.role = 'client';
      user.restaurateurStatus = 'rejected';
    }

    await user.save();

    res.json({
      user: user.toJSON(),
      message:
        action === 'approve'
          ? 'Demande Restaurateur acceptée avec succès'
          : 'Demande Restaurateur refusée',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getAllUsers,
  toggleUserActive,
  updateUserRole,
  reviewRestaurateurRequest,
};
