const express = require('express');
const {
  getServices,
  getServiceByCode,
  getPopularServices,
  searchServices,
  getCategories,
  getServiceAnalytics,
  checkAvailability,
  syncServices
} = require('../controllers/serviceController');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Public service routes (require authentication but not admin)
router.get('/', getServices);
router.get('/popular', getPopularServices);
router.get('/search', searchServices);
router.get('/categories', getCategories);
router.get('/:code', getServiceByCode);
router.get('/:code/availability', checkAvailability);

// Admin-only routes
router.get('/analytics', requireAdmin, getServiceAnalytics);
router.post('/sync', requireAdmin, syncServices);

module.exports = router;