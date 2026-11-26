const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const {
  getRestaurants,
  getMyRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  updateRestaurantStatus,
} = require('../controllers/restaurantController');

router.get('/mine', protect, authorize('restaurateur', 'admin'), getMyRestaurants);
router.get('/', getRestaurants);
router.get('/:id', getRestaurantById);
router.post('/', protect, authorize('restaurateur', 'admin'), createRestaurant);
router.put('/:id', protect, authorize('restaurateur', 'admin'), updateRestaurant);
router.delete('/:id', protect, authorize('restaurateur', 'admin'), deleteRestaurant);
router.patch('/:id/status', protect, authorize('admin'), updateRestaurantStatus);

module.exports = router;
