const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const {
  createOrder,
  getMyOrders,
  getRestaurantOrders,
  getRestaurantStats,
  updateOrderStatus,
} = require('../controllers/orderController');

router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/restaurant/stats', protect, authorize('restaurateur', 'admin'), getRestaurantStats);
router.get('/restaurant', protect, authorize('restaurateur', 'admin'), getRestaurantOrders);
router.put('/:id/status', protect, authorize('restaurateur', 'admin'), updateOrderStatus);

module.exports = router;
