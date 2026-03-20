const Chat = require('../models/Chat');
const User = require('../models/User');

// Create or fetch 1v1 chat request
const accessChat = async (req, res) => {
    const { userId } = req.body;

    if (!userId) return res.sendStatus(400);

    let isChat = await Chat.findOne({
        isGroupChat: false,
        $and: [
            { users: { $elemMatch: { $eq: req.user._id } } },
            { users: { $elemMatch: { $eq: userId } } },
        ],
    })
        .populate("users", "-password")
        .populate("latestMessage");

    if (isChat) {
        res.send(isChat);
    } else {
        const chatData = {
            chatName: "sender",
            isGroupChat: false,
            users: [req.user._id, userId],
            status: 'pending', // Private messaging starts as pending
        };

        try {
            const createdChat = await Chat.create(chatData);
            const fullChat = await Chat.findOne({ _id: createdChat._id }).populate(
                "users",
                "-password"
            );
            res.status(201).send(fullChat);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
};

// Fetch all accepted chats for a user
const fetchChats = async (req, res) => {
    try {
        const Message = require('../models/Message');

        // $nin: fetch chats that are NOT pending/rejected.
        // Chats without a status field (created before feature) also match — backward compatible.
        const results = await Chat.find({
            users: { $elemMatch: { $eq: req.user._id } },
            status: { $nin: ['pending', 'rejected'] }
        })
            .populate("users", "-password")
            .populate("groupAdmin", "-password")
            .populate({
                path: "latestMessage",
                populate: { path: "sender", select: "username avatar email" }
            })
            .sort({ updatedAt: -1 });

        // Build plain JSON objects with unreadCount attached
        const chatsWithUnread = await Promise.all(results.map(async (chat) => {
            const unreadCount = await Message.countDocuments({
                chat: chat._id,
                sender: { $ne: req.user._id },
                status: { $ne: 'seen' }
            });
            const chatJSON = chat.toJSON();   // plain JS object, no Mongoose magic
            chatJSON.unreadCount = unreadCount;
            return chatJSON;
        }));

        res.status(200).json(chatsWithUnread);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Fetch pending chat requests
const fetchRequests = async (req, res) => {
    try {
        const results = await Chat.find({
            users: { $elemMatch: { $eq: req.user._id } },
            status: 'pending'
        })
            .populate("users", "-password")
            .populate("groupAdmin", "-password")
            .sort({ updatedAt: -1 });

        res.status(200).send(results);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Create Group Chat
const createGroupChat = async (req, res) => {
    if (!req.body.users || !req.body.name) {
        return res.status(400).send({ message: "Please fill all fields" });
    }

    const users = JSON.parse(req.body.users);
    if (users.length < 2) {
        return res.status(400).send("More than 2 users are required for a group chat");
    }

    users.push(req.user);

    try {
        const groupChat = await Chat.create({
            chatName: req.body.name,
            users,
            isGroupChat: true,
            groupAdmin: req.user,
        });

        const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        res.status(200).json(fullGroupChat);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
};

// Delete Chat
const deleteChat = async (req, res) => {
    try {
        const chatId = req.params.chatId;
        const chat = await Chat.findById(chatId);

        if (!chat) return res.status(404).json({ message: "Chat not found" });

        // Check permissions: either 1v1 member or group admin
        const isMember = chat.users.includes(req.user._id);
        if (!isMember) {
            return res.status(403).json({ message: "Not authorized to delete this chat" });
        }

        // For 1v1, we usually "leave" or "hide", but here I'll implement full delete for demo
        await Chat.findByIdAndDelete(chatId);
        
        // Also delete all messages in this chat
        const Message = require('../models/Message');
        await Message.deleteMany({ chat: chatId });

        res.json({ message: "Chat deleted successfully", chatId });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Respond to chat request (Accept/Reject)
const respondToRequest = async (req, res) => {
    const { chatId, action } = req.body; // 'accepted' or 'rejected'

    if (!['accepted', 'rejected'].includes(action)) {
        return res.status(400).json({ message: "Invalid action" });
    }

    try {
        const chat = await Chat.findById(chatId);
        if (!chat) return res.status(404).json({ message: "Chat not found" });

        if (!chat.users.includes(req.user._id)) {
            return res.status(403).json({ message: "Not authorized" });
        }

        chat.status = action;
        await chat.save();

        res.json({ message: `Chat ${action} successfully`, chat });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { 
    accessChat, 
    fetchChats, 
    fetchRequests, 
    createGroupChat, 
    deleteChat, 
    respondToRequest 
};
