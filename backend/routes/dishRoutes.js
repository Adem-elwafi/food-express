const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const {
  getDishes,
  createDish,
  updateDish,
  deleteDish,
} = require('../controllers/dishController');

router.get('/', getDishes);
router.post('/', protect, authorize('restaurateur', 'admin'), createDish);
router.put('/:id', protect, authorize('restaurateur', 'admin'), updateDish);
router.delete('/:id', protect, authorize('restaurateur', 'admin'), deleteDish);

module.exports = router;
