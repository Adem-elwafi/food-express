const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const {
  getProfile,
  updateProfile,
  changePassword,
  getAllUsers,
  toggleUserActive,
} = require('../controllers/userController');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);
router.get('/', protect, authorize('admin'), getAllUsers);
router.patch('/:id/toggle', protect, authorize('admin'), toggleUserActive);

module.exports = router;
