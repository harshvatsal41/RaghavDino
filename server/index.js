import http from "node:http";
import { Server } from "socket.io";

const port = Number(process.env.PORT || 4000);
const httpServer = http.createServer();
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const rooms = new Map();

io.on("connection", (socket) => {
  socket.on("race:join", ({ mode = "multiplayer" } = {}) => {
    const room = mode;
    socket.join(room);
    socket.data.room = room;
    socket.data.player = { id: socket.id, x: 144, y: 470, score: 0, distance: 0, combo: 0, biome: "Desert" };
    if (!rooms.has(room)) rooms.set(room, new Map());
    rooms.get(room).set(socket.id, socket.data.player);
    broadcast(room);
  });

  socket.on("player:update", (state = {}) => {
    const room = socket.data.room;
    if (!room || !rooms.has(room)) return;
    const player = rooms.get(room).get(socket.id);
    if (!player) return;
    Object.assign(player, state, { id: socket.id, updatedAt: Date.now() });
  });

  socket.on("disconnect", () => {
    const room = socket.data.room;
    if (room && rooms.has(room)) {
      rooms.get(room).delete(socket.id);
      broadcast(room);
    }
  });
});

setInterval(() => {
  for (const room of rooms.keys()) broadcast(room);
}, 100);

function broadcast(room) {
  const players = Array.from(rooms.get(room)?.values() || []);
  io.to(room).emit("race:state", players);
}

httpServer.listen(port, () => {
  console.log(`Dino Nexus multiplayer server listening on :${port}`);
});
