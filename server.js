
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authroute from "./routes/auth.js";
import userRoute from "./routes/user.js";
import postsRoute from "./routes/posts.js";
import notificationsRoute from "./routes/notifications.js";
import searchRoute from "./routes/search.js";
import feedRoute from "./routes/feed.js";
import studyGroupsRoute from "./routes/studyGroups.js";
import uploadRoute from "./routes/upload.js";
import messagesRoute from "./routes/messages.js";
import connectDB from "./controllers/config/mongodb.config.js";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";
import { verifyToken } from "./middleware/auth.js";

dotenv.config();

const app = express();

// CORS configuration
const corsOptions = {
  origin: process.env.CLIENT_URL || "http://localhost:3001",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

// Create HTTP server
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3001",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Socket.IO authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error'));
  }

  try {
    const decoded = verifyToken(token);
    socket.userId = decoded.userId;
    next();
  } catch (error) {
    return next(new Error('Authentication error'));
  }
});

// Track connected users
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.userId}`);

  // Add user to connected users
  connectedUsers.set(socket.userId, socket.id);

  // Notify others about new user connection
  socket.broadcast.emit('user:online', { userId: socket.userId });

  // Handle new post
  socket.on('post:create', (post) => {
    socket.broadcast.emit('post:new', post);
  });

  // Handle new comment
  socket.on('comment:create', ({ postId, comment }) => {
    io.emit(`post:${postId}:comment`, comment);
  });

  // Handle post like
  socket.on('post:like', ({ postId, userId }) => {
    io.emit(`post:${postId}:like`, { postId, userId });
  });

  // Handle comment like
  socket.on('comment:like', ({ commentId, userId }) => {
    io.emit(`comment:${commentId}:like`, { commentId, userId });
  });

  // Handle user typing
  socket.on('typing:start', ({ postId, userId }) => {
    socket.to(`post:${postId}`).emit('typing:status', { userId, isTyping: true });
  });

  socket.on('typing:stop', ({ postId, userId }) => {
    socket.to(`post:${postId}`).emit('typing:status', { userId, isTyping: false });
  });

  // ======== DM MESSAGING EVENTS ========

  // Join user's private room for DMs
  socket.join(`user:${socket.userId}`);

  // Handle DM typing indicators
  socket.on('dm:typing:start', ({ conversationId, recipientId }) => {
    const recipientSocketId = connectedUsers.get(recipientId);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('dm:typing', {
        conversationId,
        userId: socket.userId,
        isTyping: true
      });
    }
  });

  socket.on('dm:typing:stop', ({ conversationId, recipientId }) => {
    const recipientSocketId = connectedUsers.get(recipientId);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('dm:typing', {
        conversationId,
        userId: socket.userId,
        isTyping: false
      });
    }
  });

  // Handle real-time message delivery (backup for controller emit)
  socket.on('dm:send', ({ recipientId, message }) => {
    io.to(`user:${recipientId}`).emit('message:new', message);
  });

  // Handle message read receipts
  socket.on('dm:read', ({ conversationId, recipientId }) => {
    io.to(`user:${recipientId}`).emit('message:read', {
      conversationId,
      readBy: socket.userId
    });
  });

  // ======== END DM EVENTS ========

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.userId}`);
    connectedUsers.delete(socket.userId);
    socket.broadcast.emit('user:offline', { userId: socket.userId });
  });
});

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Make io accessible to routes
app.set('io', io);

// API Routes
app.get("/", (req, res) => res.send("API is running..."));
app.use('/api/auth', authroute);
app.use("/api/users", userRoute);
app.use('/api/posts', postsRoute);
app.use('/api/notifications', notificationsRoute);
app.use('/api/search', searchRoute);
app.use('/api/feed', feedRoute);
app.use('/api/study-groups', studyGroupsRoute);
app.use('/api/upload', uploadRoute);
app.use('/api/messages', messagesRoute);

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await connectDB();

    // Start HTTP server with Socket.IO
    httpServer.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log(`WebSocket server is running on ws://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  // Close server & exit process
  httpServer.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  // Close server & exit process
  httpServer.close(() => process.exit(1));
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully');
  httpServer.close(() => {
    console.log('Process terminated');
  });
});

start();



