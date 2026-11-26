const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');

async function getDishes(req, res, next) {
  try {
    const { restaurant, categorie, disponible, search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (restaurant) filter.restaurant = restaurant;
    if (categorie) filter.categorie = categorie;
    if (disponible === 'true') filter.disponible = true;
    else if (disponible === 'false') filter.disponible = false;
    if (search && String(search).trim()) {
      filter.nom = new RegExp(String(search).trim(), 'i');
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [total, data] = await Promise.all([
      Dish.countDocuments(filter),
      Dish.find(filter)
        .populate('categorie', 'nom')
        .populate('restaurant', 'nom fraisLivraison isOpen')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
    ]);

    res.json({
      data,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function createDish(req, res, next) {
  try {
    const { nom, description, prix, image, disponible, categorie, restaurant } = req.body;
    if (!nom || prix === undefined || !categorie || !restaurant) {
      return res
        .status(400)
        .json({ message: 'Nom, prix, catégorie et restaurant sont requis.' });
    }

    const rest = await Restaurant.findById(restaurant);
    if (!rest) {
      return res.status(404).json({ message: 'Restaurant introuvable.' });
    }

    if (req.user.role === 'restaurateur' && !rest.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'Vous ne pouvez gérer que les plats de vos propres restaurants.' });
    }

    const cat = await Category.findById(categorie);
    if (!cat) {
      return res.status(404).json({ message: 'Catégorie introuvable.' });
    }

    const dish = await Dish.create({
      nom: String(nom).trim(),
      description: description ? String(description).trim() : '',
      prix: Number(prix),
      image: image || '/assets/images/restaurants/rest-pizza-house.webp',
      disponible: disponible !== undefined ? Boolean(disponible) : true,
      categorie: cat._id,
      restaurant: rest._id,
    });

    const populated = await Dish.findById(dish._id).populate('categorie', 'nom');
    res.status(201).json({ dish: populated });
  } catch (err) {
    next(err);
  }
}

async function updateDish(req, res, next) {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: 'Plat introuvable.' });
    }

    const rest = await Restaurant.findById(dish.restaurant);
    if (!rest) {
      return res.status(404).json({ message: 'Restaurant introuvable.' });
    }

    if (req.user.role === 'restaurateur' && !rest.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'Vous ne pouvez modifier que les plats de vos propres restaurants.' });
    }

    const fields = ['nom', 'description', 'prix', 'image', 'disponible', 'categorie'];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        dish[f] = f === 'prix' ? Number(req.body[f]) : req.body[f];
      }
    }

    await dish.save();
    const populated = await Dish.findById(dish._id).populate('categorie', 'nom');
    res.json({ dish: populated });
  } catch (err) {
    next(err);
  }
}

async function deleteDish(req, res, next) {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: 'Plat introuvable.' });
    }

    const rest = await Restaurant.findById(dish.restaurant);
    if (rest && req.user.role === 'restaurateur' && !rest.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'Vous ne pouvez supprimer que les plats de vos propres restaurants.' });
    }

    await dish.deleteOne();
    res.json({ message: 'Plat supprimé avec succès' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDishes, createDish, updateDish, deleteDish };
