let io;

const init = (server) => {
  const { Server } = require('socket.io');
  io = new Server(server);

  io.on('connection', (socket) => {
    // Join user's personal room
    socket.on('join', (userId) => {
      socket.join(`user:${userId}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io chưa được khởi tạo');
  return io;
};

// Broadcast low stock alert to all connected clients
const emitLowStockAlert = (item) => {
  if (!io) return;
  io.emit('low_stock', {
    id: item._id,
    name: item.name,
    quantity: item.quantity,
    unit: item.unit,
    minQuantity: item.minQuantity,
  });
};

// Emit new transaction to all clients
const emitNewTransaction = (transaction) => {
  if (!io) return;
  io.emit('new_transaction', {
    type: transaction.type,
    itemName: transaction.item?.name,
    quantity: transaction.quantity,
    unit: transaction.item?.unit,
    user: transaction.user?.name,
    time: new Date(transaction.createdAt).toLocaleString('vi-VN'),
  });
};

module.exports = { init, getIO, emitLowStockAlert, emitNewTransaction };
