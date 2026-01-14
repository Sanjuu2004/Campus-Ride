const app = require('./app');
const http = require('http');
const { Server } = require('socket.io');
const Chat = require('./models/Chat');

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Join a ride room
  socket.on('joinRide', (rideId) => {
    socket.join(rideId);
  });

  // Handle sending a message
  socket.on('chatMessage', async ({ rideId, senderId, message }) => {
    // Save message to DB
    const chatMsg = await Chat.create({ rideId, sender: senderId, message });
    // Emit to all in the room
    io.to(rideId).emit('chatMessage', {
      rideId,
      sender: senderId,
      message,
      timestamp: chatMsg.timestamp
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 