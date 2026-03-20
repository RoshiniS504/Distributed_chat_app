const express = require('express');
const { registerUser, authUser, allUsers } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.get('/users', protect, allUsers);

module.exports = router;
