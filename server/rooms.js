const crypto = require("crypto");

function createRoomManager() {
  const users = new Map();
  const strokes = [];
  const redoStack = [];

  function addUser(socket) {
    const user = {
      id: crypto.randomUUID(),
      color: `hsl(${Math.random() * 360}, 70%, 55%)`,
      socket
    };
    users.set(user.id, user);
    return user;
  }

  function removeUser(id) {
    users.delete(id);
  }

  function broadcast(message) {
    const data = JSON.stringify(message);
    users.forEach(({ socket }) => {
      if (socket.readyState === 1) socket.send(data);
    });
  }

  function commitStroke(stroke) {
    strokes.push(stroke);
    redoStack.length = 0;
  }

 //global undo/redo
  function undo(userId) {
    for (let i = strokes.length - 1; i >= 0; i--) {
      if (strokes[i].userId === userId) {
        const [removed] = strokes.splice(i, 1);
        redoStack.push(removed);
        return removed;
      }
    }
    return null;
  }

  function redo(userId) {
    for (let i = redoStack.length - 1; i >= 0; i--) {
      if (redoStack[i].userId === userId) {
        const [restored] = redoStack.splice(i, 1);
        strokes.push(restored);
        return restored;
      }
    }
    return null;
  }

  function getState() {
    return {
      strokes,
      users: Array.from(users.values()).map(({ socket, ...u }) => u)
    };
  }

  return {
    addUser,
    removeUser,
    broadcast,
    commitStroke,
    undo,
    redo,
    getState
  };
}

module.exports = { createRoomManager };
