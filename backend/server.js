const express = require('express');
const http = require('http');
const WebSocket = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Store volume of 15 tables
let tableData = Array(15).fill(0);

wss.on('connection', (ws) => {
    ws.on('message', (message) => {
        const data = JSON.parse(message);

        // Update specific table
        tableData[data.tableId] = data.volume;

        // Broadcast to all clients
        wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(tableData));
            }
        });
    });
});

server.listen(3000, () => {
    console.log('Server running on port 3000');
});