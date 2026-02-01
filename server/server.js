const path = require("path");
const http = require("http");
const express = require("express");
const WebSocket = require("ws");
const { createRoomManager } = require("./rooms");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, "../client")));

const rooms = createRoomManager();

wss.on("connection", (socket) => {
  const user = rooms.addUser(socket);

  socket.send(JSON.stringify({
  type: "STATE_SYNC",
  payload: {
    userId: user.id,
    strokes: rooms.getState().strokes,
    users: rooms.getState().users
  }
   }));


  rooms.broadcast({
    type: "USER_JOINED",
    payload: user
  });

  socket.on("message", (raw) => {
    const msg = JSON.parse(raw);

    if (msg.type === "STROKE_COMMIT") {
      const stroke = {
        ...msg.payload,
        userId: user.id,
        timestamp: Date.now()
      };
      rooms.commitStroke(stroke);
      rooms.broadcast({ type: "STROKE_APPEND", payload: stroke });
    }

    if (msg.type === "UNDO") {
      const removed = rooms.undo(user.id);
      if (removed) {
        rooms.broadcast({
          type: "STROKE_REMOVE",
          payload: { id: removed.id }
        });
      }
    }

    if (msg.type === "REDO") {
      const restored = rooms.redo(user.id);
      if (restored) {
        rooms.broadcast({
          type: "STROKE_APPEND",
          payload: restored
        });
      }
    }
  });

  socket.on("close", () => {
    rooms.removeUser(user.id);
    rooms.broadcast({
      type: "USER_LEFT",
      payload: { userId: user.id }
    });
  });
});

server.listen(3000, () => {
  console.log("Running at http://localhost:3000");
});
