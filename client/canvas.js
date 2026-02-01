import { Tools } from "./tools.js";

export function createCanvasEngine(canvas) {
  const ctx = canvas.getContext("2d");

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;

  ctx.scale(dpr, dpr);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  let strokes = [];

  function drawSegment(stroke, i) {
    const pts = stroke.points;

    ctx.save();
    ctx.globalCompositeOperation = Tools[stroke.tool].composite;
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;

    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();
    ctx.restore();
  }

  function redraw() {
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    for (const stroke of strokes) {
      for (let i = 0; i < stroke.points.length - 1; i++) {
        drawSegment(stroke, i);
      }
    }
  }

  //server

  function setState(serverStrokes) {
    strokes = serverStrokes;
    redraw();
  }

  function appendStroke(stroke) {
    strokes.push(stroke);
    redraw();
  }

  function removeStroke(id) {
    strokes = strokes.filter(s => s.id !== id);
    redraw();
  }

  return {
    setState,
    appendStroke,
    removeStroke
  };
}
