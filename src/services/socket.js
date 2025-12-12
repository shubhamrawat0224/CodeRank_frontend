import { io } from "socket.io-client";
import { getToken } from "./auth";

let socket = null;

export function connectSocket(tokenFromAuth) {
  const token = tokenFromAuth || getToken();
  if (!token) return null;

  // Avoid duplicate connections
  if (socket && socket.connected) return socket;

  socket = io(import.meta.env.VITE_WS_URL || "http://localhost:4000", {
    auth: { token },       // Backend expects token here
    transports: ["websocket"],
    reconnection: true,
  });

  // 🔵 CONNECTION EVENTS
  socket.on("connect", () => {
    console.log(`[socket] connected: ${socket.id}`);
  });

  socket.on("disconnect", () => {
    console.log("[socket] disconnected");
  });

  socket.on("connect_error", (err) => {
    console.error("[socket] connection error:", err.message);
  });

  socket.on("reconnect_attempt", (attempt) => {
    console.log(`[socket] reconnect attempt #${attempt}`);
  });

  // 🔵 Debugging channels (optional)
  socket.on("debugWorker", (msg) => {
    console.log("[socket] debugWorker:", msg);
  });

  // Expose socket in browser for debugging
  try {
    window.__coderank_socket = socket;
  } catch { }

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    console.log("[socket] disconnect called");
    socket.disconnect();
    socket = null;
  }
}
