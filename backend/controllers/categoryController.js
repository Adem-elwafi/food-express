const Category = require('../models/Category');
const Restaurant = require('../models/Restaurant');

async function getCategories(req, res, next) {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.restaurant) filter.restaurant = req.query.restaurant;

    const categories = await Category.find(filter).sort({ nom: 1 });
    res.json({ data: categories });
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const { nom, description, icon, type, restaurant } = req.body;
    if (!nom || !String(nom).trim()) {
      return res.status(400).json({ message: 'Le nom de la catégorie est requis.' });
    }

    let resolvedType = type || 'cuisine';
    let resolvedRestaurant = restaurant || null;

    if (req.user.role === 'restaurateur') {
      if (!resolvedRestaurant) {
        return res.status(400).json({ message: 'Le restaurant est requis pour une catégorie de menu.' });
      }
      const rest = await Restaurant.findById(resolvedRestaurant);
      if (!rest) {
        return res.status(404).json({ message: 'Restaurant introuvable.' });
      }
      if (!rest.owner.equals(req.user._id)) {
        return res.status(403).json({ message: 'Vous ne pouvez gérer que vos propres restaurants.' });
      }
      resolvedType = 'menu';
    } else if (resolvedType === 'menu' && resolvedRestaurant) {
      const rest = await Restaurant.findById(resolvedRestaurant);
      if (!rest) {
        return res.status(404).json({ message: 'Restaurant introuvable.' });
      }
    }

    const dup = await Category.findOne({
      nom: new RegExp(`^${String(nom).trim()}$`, 'i'),
      type: resolvedType,
      restaurant: resolvedRestaurant,
    });
    if (dup) {
      return res.status(409).json({ message: 'Cette catégorie existe déjà.' });
    }

    const category = await Category.create({
      nom: String(nom).trim(),
      description: description ? String(description).trim() : '',
      icon: icon || 'utensils',
      type: resolvedType,
      restaurant: resolvedRestaurant,
    });

    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Catégorie introuvable.' });
    }

    if (req.user.role === 'restaurateur') {
      if (!category.restaurant) {
        return res.status(403).json({ message: 'Seul un administrateur peut modifier les catégories générales.' });
      }
      const rest = await Restaurant.findById(category.restaurant);
      if (!rest || !rest.owner.equals(req.user._id)) {
        return res.status(403).json({ message: 'Accès refusé.' });
      }
    }

    const { nom, description, icon } = req.body;
    if (nom !== undefined) category.nom = String(nom).trim();
    if (description !== undefined) category.description = String(description).trim();
    if (icon !== undefined) category.icon = icon;
    await category.save();

    res.json({ category });
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Catégorie introuvable.' });
    }

    if (req.user.role === 'restaurateur') {
      if (!category.restaurant) {
        return res.status(403).json({ message: 'Seul un administrateur peut supprimer les catégories générales.' });
      }
      const rest = await Restaurant.findById(category.restaurant);
      if (!rest || !rest.owner.equals(req.user._id)) {
        return res.status(403).json({ message: 'Accès refusé.' });
      }
    }

    await category.deleteOne();
    res.json({ message: 'Catégorie supprimée avec succès' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
