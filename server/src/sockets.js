import { Server } from "socket.io";

let io = null;

export function setupSocket(server) {
  io = new Server(server, {
    cors: { origin: "*" },
  });

  io.on("connection", (socket) => {
    // identify role so admin receives monitor events
    socket.on("role", (role) => {
      if (role === "ADMIN") socket.join("role-ADMIN");
    });

    // student joins their session room
    socket.on("join-session", (sessionId) => {
      socket.join(`session-${sessionId}`);
    });
  });

  console.log("✅ Socket.IO initialized");
}

export { io };
