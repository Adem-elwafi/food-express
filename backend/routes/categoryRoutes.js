const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

router.get('/', getCategories);
router.post('/', protect, authorize('admin', 'restaurateur'), createCategory);
router.put('/:id', protect, authorize('admin', 'restaurateur'), updateCategory);
router.delete('/:id', protect, authorize('admin', 'restaurateur'), deleteCategory);

module.exports = router;
