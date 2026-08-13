const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');

// Load environment variables
dotenv.config();

const { connectDB, getDbState } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const issueRoutes = require('./routes/issueRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const server = http.createServer(app);

// Socket.io initialization
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE']
  }
});

// Pass socket.io instance to Express app
app.set('socketio', io);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serverless DB Connection Middleware (awaits DB connection before handling request)
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('[DB Middleware Error]:', err);
  }
  next();
});

// Serve static uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint with DB diagnostics
app.get('/api/health', async (req, res) => {
  await connectDB();
  const db = getDbState();
  res.json({
    status: 'OK',
    app: 'FixMyCity API',
    database: {
      connected: db.isConnected,
      readyState: db.readyState, // 1 = connected, 0 = disconnected, 2 = connecting
      lastError: db.lastError
    },
    timestamp: new Date()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/admin', adminRoutes);

// Socket.IO Events
io.on('connection', (socket) => {
  console.log(`[Socket.IO Client Connected]: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[Socket.IO Client Disconnected]: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 FixMyCity Backend API Server running on port ${PORT}`);
  console.log(`📡 Socket.IO Real-time Server active`);
  console.log(`📁 Local uploads directory: ${path.join(__dirname, 'uploads')}`);
  console.log(`=================================================`);
});
