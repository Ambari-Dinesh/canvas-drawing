let socket = null;

export function connect(onMessage) {
  socket = new WebSocket("ws://localhost:3000");

  socket.onmessage = (event) => {
    onMessage(JSON.parse(event.data));
  };
}

export function send(message) {
  if (socket && socket.readyState === 1) {
    socket.send(JSON.stringify(message));
  }
}
