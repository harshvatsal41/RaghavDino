import { ACHIEVEMENTS, STORAGE_KEY } from "@/constants/gameConstants";
import { defaultSettings } from "@/config/defaultSettings";

export const defaultSave = {
  highScore: 0,
  bestDistance: 0,
  coins: 0,
  gems: 0,
  xp: 0,
  level: 1,
  prestige: 0,
  unlocked: {
    skins: ["neon"],
    trails: ["spark"],
    pets: ["mini-dino"]
  },
  equipped: {
    skin: "neon",
    trail: "spark",
    pet: "mini-dino"
  },
  upgrades: {
    jumpHeight: 0,
    dashSpeed: 0,
    energyRegen: 0,
    scoreMultiplier: 0,
    powerDuration: 0,
    tripleJump: false,
    extraHealth: false
  },
  achievements: [],
  dailyRewardClaimedAt: null,
  settings: defaultSettings
};

export class SaveManager {
  static load() {
    if (typeof window === "undefined") return structuredClone(defaultSave);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? mergeSave(JSON.parse(raw)) : structuredClone(defaultSave);
    } catch {
      return structuredClone(defaultSave);
    }
  }

  static save(save) {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    this.saveIndexed(save);
  }

  static saveIndexed(save) {
    if (!("indexedDB" in window)) return;
    const request = indexedDB.open("dino-nexus", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("saves");
    request.onsuccess = () => {
      const tx = request.result.transaction("saves", "readwrite");
      tx.objectStore("saves").put(save, "profile");
    };
  }

  static applyRun(save, run) {
    const next = mergeSave(save);
    const unlocked = [];
    next.highScore = Math.max(next.highScore, Math.floor(run.score));
    next.bestDistance = Math.max(next.bestDistance, Math.floor(run.distance));
    next.coins += run.coinsCollected;
    next.xp += Math.floor(run.score / 12 + run.distance / 18);
    while (next.xp >= next.level * 420) {
      next.xp -= next.level * 420;
      next.level += 1;
      next.gems += 1;
    }
    for (const achievement of ACHIEVEMENTS) {
      if (!next.achievements.includes(achievement.id) && achievement.test(run)) {
        next.achievements.push(achievement.id);
        next.coins += achievement.reward;
        unlocked.push(achievement);
      }
    }
    SaveManager.save(next);
    return { save: next, unlocked };
  }
}

function mergeSave(save) {
  return {
    ...structuredClone(defaultSave),
    ...save,
    settings: { ...defaultSettings, ...save?.settings },
    upgrades: { ...defaultSave.upgrades, ...save?.upgrades },
    unlocked: { ...defaultSave.unlocked, ...save?.unlocked },
    equipped: { ...defaultSave.equipped, ...save?.equipped }
  };
}
