const Message = require('../models/Message');
const User = require('../models/User');
const Chat = require('../models/Chat');

// Send Message
const sendMessage = async (req, res) => {
    const { content, chatId, fileUrl, fileType } = req.body;

    if ((!content && !fileUrl) || !chatId) {
        return res.status(400).json({ message: "Content or file is required" });
    }

    const newMessage = {
        sender: req.user._id,
        content: content || (fileType ? `Sent a ${fileType}` : ""),
        chat: chatId,
        fileUrl: fileUrl || null,
        fileType: fileType || null,
        status: 'sent'
    };

    try {
        let message = await Message.create(newMessage);
        message = await message.populate("sender", "username avatar");
        message = await message.populate("chat");
        message = await User.populate(message, {
            path: "chat.users",
            select: "username avatar email",
        });

        await Chat.findByIdAndUpdate(chatId, { latestMessage: message });

        res.json(message);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
};

// Fetch messages for a chat with pagination
const allMessages = async (req, res) => {
    try {
        const pageSize = 50;
        const page = Number(req.query.page) || 1;
        
        // Mark all messages from other users as 'seen'
        await Message.updateMany(
            { chat: req.params.chatId, sender: { $ne: req.user._id }, status: { $ne: 'seen' } },
            { $set: { status: 'seen' } }
        );

        const messages = await Message.find({ chat: req.params.chatId })
            .populate("sender", "username avatar email")
            .populate("chat")
            .sort({ createdAt: -1 })
            .limit(pageSize)
            .skip(pageSize * (page - 1));
            
        // Return messages in chronological order for the frontend
        res.json(messages.reverse());
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete Message
const deleteMessage = async (req, res) => {
    try {
        const messageId = req.params.messageId;
        const message = await Message.findById(messageId);

        if (!message) return res.status(404).json({ message: "Message not found" });

        // Ensure user is the sender
        if (message.sender.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this message" });
        }

        message.content = "Message deleted";
        message.isDeleted = true;
        message.fileUrl = null;
        message.fileType = null;
        await message.save();

        res.json({ message: "Message deleted successfully", messageId });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { sendMessage, allMessages, deleteMessage };
