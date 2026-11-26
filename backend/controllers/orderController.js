const Order = require('../models/Order');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');

const ALLOWED_TRANSITIONS = {
  en_attente: ['acceptee', 'annulee'],
  acceptee: ['en_preparation', 'annulee'],
  en_preparation: ['en_livraison', 'annulee'],
  en_livraison: ['livree', 'annulee'],
  livree: [],
  annulee: [],
};

async function createOrder(req, res, next) {
  try {
    const { restaurant, articles, adresseLivraison, modePaiement, remarque } = req.body;

    if (!restaurant || !adresseLivraison || !String(adresseLivraison).trim()) {
      return res
        .status(400)
        .json({ message: "Le restaurant et l'adresse de livraison sont requis." });
    }

    // Rule #4: Une commande doit contenir au moins un article.
    if (!Array.isArray(articles) || articles.length < 1) {
      return res
        .status(400)
        .json({ message: 'Une commande doit contenir au moins un article.' });
    }

    const rest = await Restaurant.findById(restaurant);
    if (!rest) {
      return res.status(404).json({ message: 'Restaurant introuvable.' });
    }
    if (rest.isSuspended || !rest.isValidated) {
      return res.status(400).json({ message: 'Ce restaurant est actuellement indisponible.' });
    }

    const snapshotArticles = [];
    let sousTotal = 0;

    for (const item of articles) {
      const qty = Number(item.quantite);
      // Rule #5: La quantité de chaque article doit être supérieure ou égale à 1.
      if (!Number.isInteger(qty) || qty < 1) {
        return res
          .status(400)
          .json({ message: 'La quantité de chaque article doit être un entier >= 1.' });
      }

      const dish = await Dish.findById(item.plat);
      if (!dish || !dish.restaurant.equals(rest._id)) {
        return res
          .status(400)
          .json({ message: "Un des plats sélectionnés n'appartient pas à ce restaurant." });
      }

      // Rule #3: Un client ne peut commander que des plats disponibles.
      if (!dish.disponible) {
        return res
          .status(400)
          .json({ message: `Le plat "${dish.nom}" est actuellement indisponible.` });
      }

      // Snapshot dish name and unit price at time of order (Cahier des charges p.11)
      snapshotArticles.push({
        plat: dish._id,
        nom: dish.nom,
        quantite: qty,
        prixUnitaire: dish.prix,
      });

      sousTotal += dish.prix * qty;
    }

    // Rule #6: Le total est calculé automatiquement par le serveur, jamais accepté aveuglément depuis Angular.
    const fraisLivraison = Number(rest.fraisLivraison || 0);
    const total = sousTotal + fraisLivraison;

    const order = await Order.create({
      client: req.user._id,
      restaurant: rest._id,
      articles: snapshotArticles,
      adresseLivraison: String(adresseLivraison).trim(),
      sousTotal,
      fraisLivraison,
      total,
      modePaiement: modePaiement === 'en_ligne' ? 'en_ligne' : 'livraison',
      statut: 'en_attente',
      remarque: remarque ? String(remarque).trim() : '',
    });

    const populated = await Order.findById(order._id).populate(
      'restaurant',
      'nom adresse image typeCuisine fraisLivraison'
    );

    res.status(201).json({
      order: populated,
      message: 'Commande enregistrée avec succès',
    });
  } catch (err) {
    next(err);
  }
}

async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ client: req.user._id })
      .populate('restaurant', 'nom adresse image typeCuisine')
      .sort({ createdAt: -1 });
    res.json({ data: orders });
  } catch (err) {
    next(err);
  }
}

async function getRestaurantOrders(req, res, next) {
  try {
    const restFilter = req.user.role === 'admin' ? {} : { owner: req.user._id };
    const restaurants = await Restaurant.find(restFilter).select('_id');
    const restIds = restaurants.map((r) => r._id);

    const filter = { restaurant: { $in: restIds } };
    if (req.query.statut && req.query.statut !== 'all') {
      filter.statut = req.query.statut;
    }

    const orders = await Order.find(filter)
      .populate('client', 'nom prenom email telephone')
      .populate('restaurant', 'nom')
      .sort({ createdAt: -1 });

    res.json({ data: orders });
  } catch (err) {
    next(err);
  }
}

async function getRestaurantStats(req, res, next) {
  try {
    const restFilter = req.user.role === 'admin' ? {} : { owner: req.user._id };
    const restaurants = await Restaurant.find(restFilter).select('_id');
    const restIds = restaurants.map((r) => r._id);

    const orders = await Order.find({ restaurant: { $in: restIds } });

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.statut === 'en_attente').length;
    const acceptedOrders = orders.filter((o) =>
      ['acceptee', 'en_preparation', 'en_livraison', 'livree'].includes(o.statut)
    ).length;
    const revenue = orders
      .filter((o) => o.statut !== 'annulee')
      .reduce((sum, o) => sum + (o.total || 0), 0);

    const dishMap = new Map();
    for (const o of orders) {
      if (o.statut === 'annulee') continue;
      for (const art of o.articles) {
        const key = String(art.plat);
        const curr = dishMap.get(key) || {
          _id: key,
          nom: art.nom,
          totalQuantity: 0,
          totalRevenue: 0,
        };
        curr.totalQuantity += art.quantite;
        curr.totalRevenue += art.quantite * art.prixUnitaire;
        dishMap.set(key, curr);
      }
    }

    const topDishes = Array.from(dishMap.values())
      .sort((a, b) => b.totalQuantity - a.totalQuantity)
      .slice(0, 5);

    res.json({
      totalOrders,
      pendingOrders,
      acceptedOrders,
      revenue,
      topDishes,
    });
  } catch (err) {
    next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { statut } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Commande introuvable.' });
    }

    const rest = await Restaurant.findById(order.restaurant);
    if (!rest) {
      return res.status(404).json({ message: 'Restaurant introuvable.' });
    }

    // Rule #7: Un restaurateur ne peut modifier que les commandes de ses restaurants.
    if (req.user.role === 'restaurateur' && !rest.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'Vous ne pouvez modifier que les commandes de vos restaurants.' });
    }

    // Rule #9: Une commande livrée ne peut plus être modifiée.
    if (order.statut === 'livree') {
      return res
        .status(400)
        .json({ message: 'Une commande livrée ne peut plus être modifiée.' });
    }
    if (order.statut === 'annulee') {
      return res
        .status(400)
        .json({ message: 'Une commande annulée ne peut plus être modifiée.' });
    }

    // Rule #8: Le statut d'une commande doit respecter le cycle de vie défini.
    const allowed = ALLOWED_TRANSITIONS[order.statut] || [];
    if (!allowed.includes(statut)) {
      return res.status(400).json({
        message: `Transition de statut invalide : ${order.statut} -> ${statut}`,
      });
    }

    order.statut = statut;
    await order.save();

    const populated = await Order.findById(order._id)
      .populate('client', 'nom prenom email telephone')
      .populate('restaurant', 'nom');

    res.json({
      order: populated,
      message: 'Statut de la commande mis à jour',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getRestaurantOrders,
  getRestaurantStats,
  updateOrderStatus,
};
