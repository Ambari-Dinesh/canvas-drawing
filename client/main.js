import { connect, send } from "./websocket.js";
import { createCanvasEngine } from "./canvas.js";

const canvas = document.getElementById("canvas");
const usersEl = document.getElementById("users");

let engine = null;
let lastStrokes = [];

const users = new Map();
let activeStroke = null;
let myUserId = null;

//current tool settings
let currentTool = "brush";
let currentColor = "#000000";
let currentWidth = 4;

//tool buttons and inputs
const brushBtn = document.getElementById("brush");
const eraserBtn = document.getElementById("eraser");
const colorInput = document.getElementById("color");
const widthInput = document.getElementById("width");

//canvas initialization
function initCanvas() {
  engine = createCanvasEngine(canvas);
  engine.setState(lastStrokes);
}

//initial call
requestAnimationFrame(initCanvas);

//reinitialize on resize
window.addEventListener("resize", () => {
  requestAnimationFrame(initCanvas);
});

//coordinates conversion
function getCanvasPoint(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}

//user rendering
function renderUsers() {
  usersEl.innerHTML = "";

  users.forEach((u) => {
    const li = document.createElement("li");
    li.textContent = u.id.slice(0, 6);
    li.style.color = u.color;

    if (u.id === myUserId) {
      li.classList.add("me");
      li.textContent += " (You)";
    }

    usersEl.appendChild(li);
  });
}

//socket connection
connect((msg) => {
  if (msg.type === "STATE_SYNC") {
    myUserId = msg.payload.userId;

    lastStrokes = msg.payload.strokes;

    if (engine) {
      engine.setState(lastStrokes);
    }

    users.clear();
    msg.payload.users.forEach(u => users.set(u.id, u));
    renderUsers();
  }

  if (msg.type === "USER_JOINED") {
    users.set(msg.payload.id, msg.payload);
    renderUsers();
  }

  if (msg.type === "USER_LEFT") {
    users.delete(msg.payload.userId);
    renderUsers();
  }

  if (msg.type === "STROKE_APPEND") {
    lastStrokes.push(msg.payload);
    engine?.appendStroke(msg.payload);
  }

  if (msg.type === "STROKE_REMOVE") {
    lastStrokes = lastStrokes.filter(s => s.id !== msg.payload.id);
    engine?.removeStroke(msg.payload.id);
  }
});

//drawing logic
canvas.addEventListener("pointerdown", (e) => {
  if (!engine) return;

  canvas.setPointerCapture(e.pointerId);
  const { x, y } = getCanvasPoint(canvas, e);

  activeStroke = {
    id: crypto.randomUUID(),
    tool: currentTool,
    color: currentColor,
    width: currentWidth,
    points: [{ x, y }]
  };
});

canvas.addEventListener("pointermove", (e) => {
  if (!activeStroke || !engine) return;

  const { x, y } = getCanvasPoint(canvas, e);
  activeStroke.points.push({ x, y });

  engine.appendStroke({
    ...activeStroke,
    points: activeStroke.points.slice(-2)
  });
});

canvas.addEventListener("pointerup", () => {
  if (!activeStroke) return;

  send({
    type: "STROKE_COMMIT",
    payload: activeStroke
  });

  activeStroke = null;
});


window.addEventListener("keydown", (e) => {
  const isMac = navigator.platform.includes("Mac");
  const mod = isMac ? e.metaKey : e.ctrlKey;

  if (mod && e.key === "z") {
    e.preventDefault();
    send({ type: "UNDO" });
  }

  if (mod && (e.key === "y" || (e.shiftKey && e.key === "z"))) {
    e.preventDefault();
    send({ type: "REDO" });
  }
});


function setActiveTool(tool) {
  currentTool = tool;
  brushBtn.classList.toggle("active", tool === "brush");
  eraserBtn.classList.toggle("active", tool === "eraser");
}

brushBtn.onclick = () => setActiveTool("brush");
eraserBtn.onclick = () => setActiveTool("eraser");

colorInput.onchange = (e) => currentColor = e.target.value;
widthInput.oninput = (e) => currentWidth = Number(e.target.value);

setActiveTool("brush");
