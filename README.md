# Real-Time Collaborative Drawing Canvas

A real-time, multi-user drawing application where multiple users can draw simultaneously on a shared canvas with live synchronization.

The project demonstrates strong fundamentals in:
- HTML Canvas API
- Real-time WebSocket communication
- Server-authoritative state management
- Global undo / redo across users
- Responsive, dark-mode UI

---

## Features

###  Drawing Tools
- Brush & Eraser
- Multiple colors
- Adjustable stroke width
- Smooth, continuous drawing

###  Real-Time Collaboration
- Multiple users draw simultaneously
- Live stroke streaming (not post-draw sync)
- Optimistic client rendering for low latency

###  User Presence
- Online users list
- Unique color per user
- Current user highlighted

###  Global Undo / Redo
- Server-authoritative undo/redo
- Undo affects all users’ canvas
- Scoped to user’s own strokes for safe collaboration

###  UI
- Dark-mode focused interface
- Canvas visually isolated for clarity
- Responsive layout (desktop & mobile safe)

---

## Tech Stack

### Frontend
- Vanilla JavaScript (ES Modules)
- Raw HTML Canvas API (no drawing libraries)
- CSS (dark mode, responsive layout)

### Backend
- Node.js
- Express (static file serving)
- WebSockets (`ws`)

---

##  Project Structure

collaborative-canvas/
├── client/
│ ├── index.html # UI layout
│ ├── style.css # Dark mode styles
│ ├── canvas.js # Canvas rendering engine
│ ├── websocket.js # WebSocket client
│ └── main.js # App controller logic
├── server/
│ ├── server.js # Express + WebSocket server
│ └── rooms.js # Room & canvas state logic
├── package.json
├── README.md
└── ARCHITECTURE.md


---

##  How to Run

### Prerequisites
- Node.js ≥ 18

### Install & Start
```bash
npm install
npm start

http://localhost:3000


Testing with Multiple Users

Open the app in two or more browser tabs

Draw in one tab → others see it live

Try undo / redo from different users

Resize window or switch device size (responsive-safe)