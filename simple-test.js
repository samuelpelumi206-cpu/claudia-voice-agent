console.log("Node is working!");

// Super simple server
const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Server is working!');
});

server.listen(3000, () => {
  console.log('Test server running on http://localhost:3000');
});