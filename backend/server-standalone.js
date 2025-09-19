const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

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
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  credentials: true
}));
app.use(express.json());

// In-memory storage (for development without MongoDB)
let users = [];
let todos = [];
let userIdCounter = 1;
let todoIdCounter = 1;

// Helper functions
const generateId = () => Date.now().toString();

const findUserByEmail = (email) => users.find(user => user.email === email);
const findUserByUsername = (username) => users.find(user => user.username === username);
const findUserById = (id) => users.find(user => user.id === id);

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret', (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.userId = decoded.id;
    next();
  });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || username.length < 3) {
      return res.status(400).json({ message: 'Username must be at least 3 characters long' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Please provide a valid email' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Check if user exists
    if (findUserByEmail(email)) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    if (findUserByUsername(username)) {
      return res.status(400).json({ message: 'Username already taken' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = {
      id: generateId(),
      username,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };

    users.push(user);

    // Generate token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = findUserById(req.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email
    }
  });
});

// Todo Routes
app.get('/api/todos', authenticateToken, (req, res) => {
  const userTodos = todos.filter(todo => todo.user === req.userId);
  // Sort by creation date (newest first)
  userTodos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(userTodos);
});

app.get('/api/todos/:id', authenticateToken, (req, res) => {
  const todo = todos.find(t => t._id === req.params.id && t.user === req.userId);
  if (!todo) {
    return res.status(404).json({ message: 'Todo not found' });
  }
  res.json(todo);
});

app.post('/api/todos', authenticateToken, (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    if (!title || title.trim().length === 0) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const todo = {
      _id: generateId(),
      title: title.trim(),
      description: description ? description.trim() : '',
      completed: false,
      priority: priority || 'medium',
      dueDate: dueDate || null,
      user: req.userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    todos.push(todo);
    res.json(todo);
  } catch (error) {
    console.error('Create todo error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/todos/:id', authenticateToken, (req, res) => {
  try {
    const todoIndex = todos.findIndex(t => t._id === req.params.id && t.user === req.userId);
    if (todoIndex === -1) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    const { title, description, completed, priority, dueDate } = req.body;
    
    const updatedTodo = {
      ...todos[todoIndex],
      updatedAt: new Date().toISOString()
    };

    if (title !== undefined) updatedTodo.title = title.trim();
    if (description !== undefined) updatedTodo.description = description.trim();
    if (completed !== undefined) updatedTodo.completed = completed;
    if (priority !== undefined) updatedTodo.priority = priority;
    if (dueDate !== undefined) updatedTodo.dueDate = dueDate;

    todos[todoIndex] = updatedTodo;
    res.json(updatedTodo);
  } catch (error) {
    console.error('Update todo error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/todos/:id', authenticateToken, (req, res) => {
  try {
    const todoIndex = todos.findIndex(t => t._id === req.params.id && t.user === req.userId);
    if (todoIndex === -1) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    todos.splice(todoIndex, 1);
    res.json({ message: 'Todo deleted successfully' });
  } catch (error) {
    console.error('Delete todo error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// AI-Enhanced Routes (using MCP server)
const aiRoutes = require('./routes/ai');
app.use('/api/ai', aiRoutes);

// Socket.io for chat
const chatUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', (userData) => {
    chatUsers.set(socket.id, userData);
    socket.broadcast.emit('userJoined', userData);
    console.log(`${userData.username} joined the chat`);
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
    console.log(`Message from ${message.user}: ${message.message}`);
  });

  socket.on('disconnect', () => {
    const user = chatUsers.get(socket.id);
    if (user) {
      chatUsers.delete(socket.id);
      socket.broadcast.emit('userLeft', user);
      console.log(`${user.username} left the chat`);
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Todo & Chat API ready!`);
  console.log(`💾 Using in-memory storage (no MongoDB required)`);
  console.log(`🌐 Frontend should connect to: http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n📊 Application Statistics:');
  console.log(`👥 Total users: ${users.length}`);
  console.log(`📝 Total todos: ${todos.length}`);
  console.log(`💬 Active chat users: ${chatUsers.size}`);
  console.log('\n👋 Server shutting down gracefully...');
  process.exit(0);
});