const express = require('express');
const { accessChat, fetchChats, createGroupChat, deleteChat, fetchRequests, respondToRequest } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, accessChat);
router.get('/', protect, fetchChats);
router.get('/requests', protect, fetchRequests);
router.post('/respond', protect, respondToRequest);
router.post('/group', protect, createGroupChat);
router.delete('/:chatId', protect, deleteChat);

module.exports = router;
