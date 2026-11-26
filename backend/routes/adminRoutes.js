const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { getGlobalStats } = require('../controllers/adminController');

router.get('/stats', protect, authorize('admin'), getGlobalStats);

module.exports = router;
