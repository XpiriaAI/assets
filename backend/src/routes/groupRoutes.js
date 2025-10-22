const express = require('express');
const router = express.Router();
const {
  getGroups,
  getGroup,
  createGroup,
  updateGroup,
  deleteGroup,
  addMembers,
  removeMembers
} = require('../controllers/groupController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getGroups)
  .post(authorize('admin'), createGroup);

router.route('/:id')
  .get(getGroup)
  .put(updateGroup)
  .delete(authorize('admin'), deleteGroup);

router.post('/:id/members', addMembers);
router.delete('/:id/members', removeMembers);

module.exports = router;
