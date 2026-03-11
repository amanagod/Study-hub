const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Chat = require('../models/Chat');
const User = require('../models/User');

function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name avatar');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('joinRoom', (roomId) => {
      socket.join(roomId);
      socket.to(roomId).emit('userJoined', { user: socket.user, roomId });
    });

    socket.on('leaveRoom', (roomId) => {
      socket.leave(roomId);
      socket.to(roomId).emit('userLeft', { user: socket.user, roomId });
    });

    socket.on('sendMessage', async ({ roomId, description }) => {
      try {
        const chat = await Chat.create({
          name: socket.user.name,
          description,
          author: socket.user._id,
          parentId: roomId,
        });
        const populated = await chat.populate('author', 'name avatar');
        io.to(roomId).emit('newMessage', populated);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('typing', ({ roomId }) => {
      socket.to(roomId).emit('userTyping', { user: socket.user });
    });

    socket.on('stopTyping', ({ roomId }) => {
      socket.to(roomId).emit('userStoppedTyping', { user: socket.user });
    });
  });

  return io;
}

module.exports = initSocket;
