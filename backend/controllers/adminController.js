const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');

async function getGlobalStats(_req, res, next) {
  try {
    const [totalClients, totalRestaurants, totalOrders, activeUsers, pendingOrders, ordersAgg] =
      await Promise.all([
        User.countDocuments({ role: 'client' }),
        Restaurant.countDocuments(),
        Order.countDocuments(),
        User.countDocuments({ isActive: true }),
        Order.countDocuments({ statut: 'en_attente' }),
        Order.aggregate([
          {
            $group: {
              _id: '$statut',
              count: { $sum: 1 },
              revenue: {
                $sum: {
                  $cond: [{ $ne: ['$statut', 'annulee'] }, '$total', 0],
                },
              },
            },
          },
        ]),
      ]);

    const ordersByStatus = {};
    let globalRevenue = 0;
    for (const row of ordersAgg) {
      ordersByStatus[row._id] = row.count;
      globalRevenue += row.revenue || 0;
    }

    res.json({
      totalClients,
      totalRestaurants,
      totalOrders,
      globalRevenue,
      activeUsers,
      pendingOrders,
      ordersByStatus,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getGlobalStats };
