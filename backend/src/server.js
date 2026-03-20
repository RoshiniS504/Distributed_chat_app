require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const http = require('http');
const app = require('./app');
const socketIO = require('socket.io');
const connectDB = require('../config/db');
const chatSocket = require('../sockets/chatSocket');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Create HTTP Server
const server = http.createServer(app);

// Initialize Socket.IO
const io = socketIO(server, {
  cors: {
    origin: '*', // For demo, allowing all origins. Change in production!
    methods: ['GET', 'POST']
  }
});

// Use Socket handler
chatSocket(io);

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
