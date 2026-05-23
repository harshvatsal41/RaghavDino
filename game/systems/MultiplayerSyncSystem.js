import { io } from "socket.io-client";

export class MultiplayerSyncSystem {
  constructor() {
    this.socket = null;
    this.ghosts = new Map();
    this.connected = false;
  }

  connect(url = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000") {
    if (this.socket || typeof window === "undefined") return;
    this.socket = io(url, { autoConnect: false, transports: ["websocket"] });
    this.socket.on("connect", () => {
      this.connected = true;
      this.socket.emit("race:join", { mode: "multiplayer" });
    });
    this.socket.on("race:state", (players) => {
      this.ghosts = new Map(players.map((player) => [player.id, player]));
    });
    this.socket.on("disconnect", () => {
      this.connected = false;
    });
    this.socket.connect();
  }

  update(state) {
    if (state.mode !== "multiplayer") return;
    this.connect();
    if (this.socket?.connected) {
      this.socket.volatile.emit("player:update", {
        x: state.dino.x,
        y: state.dino.y,
        score: Math.floor(state.score),
        distance: Math.floor(state.distance),
        combo: state.combo,
        biome: state.biome.id
      });
    }
    state.ghosts = Array.from(this.ghosts.values());
  }

  destroy() {
    this.socket?.disconnect();
  }
}
