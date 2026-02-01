

#  ARCHITECTURE.md

```md
# Architecture – Real-Time Collaborative Canvas

This document explains how the application is structured, how data flows in real time, and how difficult problems such as global undo/redo and synchronization are handled.

---

## 🧠 High-Level Design

The system follows a **server-authoritative model**:

- The **server** owns the canonical canvas state
- Clients optimistically render strokes for responsiveness
- The server broadcasts authoritative updates
- All clients converge to the same canvas state

This ensures correctness while maintaining low latency.

---

## Data Flow Diagram (Textual)

User Action (Pointer Move)
        |
        v
Client builds stroke segment
        |
        v
Optimistic draw on local canvas
        |
        v
STROKE_COMMIT sent to server
        |
        v
Server appends stroke to history
        |
        v
Server broadcasts update
        |
        v
All clients redraw from authoritative state



