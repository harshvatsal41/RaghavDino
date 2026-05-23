export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const GROUND_Y = 566;
export const STORAGE_KEY = "dino-nexus-save-v1";

export const MODES = [
  { id: "classic", label: "Classic", description: "Endless arcade survival." },
  { id: "hardcore", label: "Hardcore", description: "One mistake ends the run." },
  { id: "zen", label: "Zen", description: "Relaxed exploration and collecting." },
  { id: "timeAttack", label: "Time Attack", description: "Score sprint with a timer." },
  { id: "bossRush", label: "Boss Rush", description: "Back-to-back boss pressure." },
  { id: "arena", label: "Arena", description: "Enemy-heavy survival." },
  { id: "multiplayer", label: "Race", description: "Socket.IO ghost racing." }
];

export const BIOMES = [
  {
    id: "desert",
    name: "Desert",
    sky: ["#f9d978", "#ff8b4a"],
    ground: "#a96532",
    accent: "#ffe29a",
    gravity: 2300,
    friction: 1,
    weather: "sandstorm"
  },
  {
    id: "jungle",
    name: "Jungle",
    sky: ["#163f35", "#33a56f"],
    ground: "#244526",
    accent: "#8df56f",
    gravity: 2300,
    friction: 1,
    weather: "rain"
  },
  {
    id: "snow",
    name: "Snow",
    sky: ["#c9f1ff", "#637da9"],
    ground: "#dff9ff",
    accent: "#ffffff",
    gravity: 2260,
    friction: 0.72,
    weather: "snow"
  },
  {
    id: "volcano",
    name: "Volcano",
    sky: ["#2a0910", "#f24d28"],
    ground: "#201112",
    accent: "#ffca3a",
    gravity: 2380,
    friction: 1,
    weather: "ash"
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    sky: ["#080a22", "#4d1d8c"],
    ground: "#111827",
    accent: "#39e7ff",
    gravity: 2300,
    friction: 1,
    weather: "glitch"
  },
  {
    id: "space",
    name: "Space",
    sky: ["#02010a", "#181145"],
    ground: "#302e4f",
    accent: "#c7b7ff",
    gravity: 1380,
    friction: 1,
    weather: "meteors"
  },
  {
    id: "underwater",
    name: "Abyss Gate",
    sky: ["#003549", "#027a8a"],
    ground: "#053942",
    accent: "#9afcff",
    gravity: 1080,
    friction: 0.86,
    weather: "bubbles",
    secret: true
  }
];

export const POWERUPS = {
  shield: { label: "Shield", duration: 9000, cooldown: 4000, color: "#39e7ff", stack: "refresh" },
  magnet: { label: "Magnet", duration: 12000, cooldown: 5000, color: "#ffd166", stack: "refresh" },
  jetpack: { label: "Jetpack", duration: 7000, cooldown: 9000, color: "#ff5d38", stack: "exclusive" },
  timeFreeze: { label: "Time Freeze", duration: 3500, cooldown: 12000, color: "#d9f7ff", stack: "exclusive" },
  speedBoost: { label: "Speed Boost", duration: 6000, cooldown: 8000, color: "#b7ff4a", stack: "refresh" },
  ghost: { label: "Ghost", duration: 5200, cooldown: 11000, color: "#c7b7ff", stack: "exclusive" },
  fireAura: { label: "Fire Aura", duration: 8200, cooldown: 9000, color: "#ff7a2f", stack: "refresh" },
  lightningDash: { label: "Lightning Dash", duration: 7500, cooldown: 10000, color: "#f9ff6b", stack: "refresh" },
  coinMultiplier: { label: "Coin x2", duration: 10000, cooldown: 7000, color: "#ffd166", stack: "refresh" },
  gravityReverse: { label: "Gravity Flip", duration: 4500, cooldown: 13000, color: "#ff4fd8", stack: "exclusive" },
  giant: { label: "Giant Dino", duration: 5000, cooldown: 15000, color: "#b7ff4a", stack: "exclusive" }
};

export const ACHIEVEMENTS = [
  { id: "first-run", title: "First Footprints", reward: 100, test: (run) => run.distance > 250 },
  { id: "combo-master", title: "Combo Master", reward: 350, test: (run) => run.bestCombo >= 20 },
  { id: "boss-killer", title: "Boss Breaker", reward: 500, test: (run) => run.bossesDefeated >= 1 },
  { id: "five-k", title: "Five Kilometer Fire", reward: 700, test: (run) => run.distance >= 5000 },
  { id: "perfect", title: "Untouched", reward: 800, test: (run) => run.damageTaken === 0 && run.distance > 1800 }
];
