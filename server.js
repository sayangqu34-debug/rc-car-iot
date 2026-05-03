const express = require("express");
const WebSocket = require("ws");

const app = express();
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log("Server jalan di port", PORT);
});

const wss = new WebSocket.Server({ server });

let lastData = { tegangan: 0, jarak: 0 };

wss.on("connection", (ws) => {
  console.log("Client connect");

  ws.send(JSON.stringify(lastData));

  ws.on("message", (msg) => {
    let data = msg.toString();

    try {
      let json = JSON.parse(data);
      lastData = json;

      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(json));
        }
      });

    } catch {
      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(data);
        }
      });
    }
  });
});