const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3001"],
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/todos', require('./routes/todos'));

// MongoDB connection with better error handling
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/todo-chat-app', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
})
.then(() => {
  console.log('✅ MongoDB connected successfully');
})
.catch(err => {
  console.log('❌ MongoDB connection failed:', err.message);
  console.log('💡 Try running the standalone version instead: npm run standalone');
  process.exit(1);
});

// Socket.io for chat
const chatUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', (userData) => {
    chatUsers.set(socket.id, userData);
    socket.broadcast.emit('userJoined', userData);
  });

  socket.on('sendMessage', (messageData) => {
    const user = chatUsers.get(socket.id);
    const message = {
      id: Date.now(),
      user: user?.username || 'Anonymous',
      message: messageData.message,
      timestamp: new Date().toISOString()
    };
    
    // Broadcast message to all connected clients
    io.emit('message', message);
  });

  socket.on('disconnect', () => {
    const user = chatUsers.get(socket.id);
    if (user) {
      chatUsers.delete(socket.id);
      socket.broadcast.emit('userLeft', user);
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Frontend should connect to: http://localhost:${PORT}`);
  console.log(`🔗 API available at: http://localhost:${PORT}/api`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`❌ Port ${PORT} is already in use`);
    console.log(`💡 Try stopping other servers or use a different port`);
    console.log(`💡 Or run the standalone version: npm run standalone`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
    process.exit(1);
  }
});