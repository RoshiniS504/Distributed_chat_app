const express = require('express');
const { sendMessage, allMessages, deleteMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, sendMessage);
router.get('/:chatId', protect, allMessages);
router.delete('/:messageId', protect, deleteMessage);

module.exports = router;
