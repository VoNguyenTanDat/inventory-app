const http = require('http');
const app = require('../app');
const socketHelper = require('../helpers/socket.helper');

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);
socketHelper.init(server);

server.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});
