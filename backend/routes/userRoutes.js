const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const {
  getProfile,
  updateProfile,
  changePassword,
  getAllUsers,
  toggleUserActive,
  updateUserRole,
  reviewRestaurateurRequest,
} = require('../controllers/userController');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);
router.get('/', protect, authorize('admin'), getAllUsers);
router.patch('/:id/toggle', protect, authorize('admin'), toggleUserActive);
router.patch('/:id/role', protect, authorize('admin'), updateUserRole);
router.patch('/:id/restaurateur-request', protect, authorize('admin'), reviewRestaurateurRequest);

module.exports = router;
