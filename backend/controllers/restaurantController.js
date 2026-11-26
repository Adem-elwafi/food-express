const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');
const Dish = require('../models/Dish');

async function getRestaurants(req, res, next) {
  try {
    const {
      search,
      typeCuisine,
      isOpen,
      sort,
      page = 1,
      limit = 12,
      all,
    } = req.query;

    const filter = {};
    if (all !== 'true') {
      filter.isValidated = true;
      filter.isSuspended = false;
    }

    if (search && String(search).trim()) {
      filter.nom = new RegExp(String(search).trim(), 'i');
    }

    if (typeCuisine && String(typeCuisine).trim() && typeCuisine !== 'Tous') {
      filter.typeCuisine = new RegExp(`^${String(typeCuisine).trim()}$`, 'i');
    }

    if (isOpen === 'true') {
      filter.isOpen = true;
    } else if (isOpen === 'false') {
      filter.isOpen = false;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    let sortObj = { createdAt: -1 };
    if (sort === 'asc') sortObj = { nom: 1 };
    else if (sort === 'desc') sortObj = { nom: -1 };

    const [total, data] = await Promise.all([
      Restaurant.countDocuments(filter),
      Restaurant.find(filter)
        .populate('owner', 'nom prenom email')
        .sort(sortObj)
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

async function getMyRestaurants(req, res, next) {
  try {
    const filter = req.user.role === 'admin' ? {} : { owner: req.user._id };
    const data = await Restaurant.find(filter).sort({ createdAt: -1 });
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function getRestaurantById(req, res, next) {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate(
      'owner',
      'nom prenom email'
    );
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant introuvable.' });
    }

    const [categories, dishes] = await Promise.all([
      Category.find({ restaurant: restaurant._id, type: 'menu' }).sort({ nom: 1 }),
      Dish.find({ restaurant: restaurant._id })
        .populate('categorie', 'nom')
        .sort({ nom: 1 }),
    ]);

    res.json({ restaurant, categories, dishes });
  } catch (err) {
    next(err);
  }
}

async function createRestaurant(req, res, next) {
  try {
    const {
      nom,
      description,
      adresse,
      typeCuisine,
      image,
      fraisLivraison,
      horaires,
      isOpen,
      owner,
    } = req.body;

    if (!nom || !description || !adresse || !typeCuisine) {
      return res
        .status(400)
        .json({ message: 'Nom, description, adresse et type de cuisine sont requis.' });
    }

    const resolvedOwner =
      req.user.role === 'admin' && owner ? owner : req.user._id;

    const restaurant = await Restaurant.create({
      nom: String(nom).trim(),
      description: String(description).trim(),
      adresse: String(adresse).trim(),
      typeCuisine: String(typeCuisine).trim(),
      image: image || '/assets/images/restaurants/rest-pizza-house.webp',
      fraisLivraison: fraisLivraison !== undefined ? Number(fraisLivraison) : 5,
      horaires: horaires || '10:00 - 23:00',
      isOpen: isOpen !== undefined ? Boolean(isOpen) : true,
      isValidated: true,
      isSuspended: false,
      owner: resolvedOwner,
    });

    res.status(201).json({ restaurant });
  } catch (err) {
    next(err);
  }
}

async function updateRestaurant(req, res, next) {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant introuvable.' });
    }

    if (req.user.role === 'restaurateur' && !restaurant.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'Vous ne pouvez modifier que vos propres restaurants.' });
    }

    const fields = [
      'nom',
      'description',
      'adresse',
      'typeCuisine',
      'image',
      'fraisLivraison',
      'horaires',
      'isOpen',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        restaurant[f] = req.body[f];
      }
    }
    if (req.user.role === 'admin' && req.body.owner !== undefined) {
      restaurant.owner = req.body.owner;
    }

    await restaurant.save();
    res.json({ restaurant });
  } catch (err) {
    next(err);
  }
}

async function deleteRestaurant(req, res, next) {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant introuvable.' });
    }

    if (req.user.role === 'restaurateur' && !restaurant.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'Vous ne pouvez supprimer que vos propres restaurants.' });
    }

    await Promise.all([
      Dish.deleteMany({ restaurant: restaurant._id }),
      Category.deleteMany({ restaurant: restaurant._id }),
      restaurant.deleteOne(),
    ]);

    res.json({ message: 'Restaurant supprimé avec succès' });
  } catch (err) {
    next(err);
  }
}

async function updateRestaurantStatus(req, res, next) {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant introuvable.' });
    }

    if (req.body.isValidated !== undefined) {
      restaurant.isValidated = Boolean(req.body.isValidated);
    }
    if (req.body.isSuspended !== undefined) {
      restaurant.isSuspended = Boolean(req.body.isSuspended);
    }
    await restaurant.save();

    res.json({ restaurant });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getRestaurants,
  getMyRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  updateRestaurantStatus,
};
