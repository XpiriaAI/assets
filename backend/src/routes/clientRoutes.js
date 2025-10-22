const express = require('express');
const router = express.Router();
const {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  getClientDashboard
} = require('../controllers/clientController');
const { protect, authorize, authorizeClientOrAdmin } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(authorize('admin'), getClients)
  .post(authorize('admin'), createClient);

router.route('/:id')
  .get(authorizeClientOrAdmin, getClient)
  .put(authorize('admin'), updateClient)
  .delete(authorize('admin'), deleteClient);

router.get('/:id/dashboard', authorizeClientOrAdmin, getClientDashboard);

module.exports = router;
