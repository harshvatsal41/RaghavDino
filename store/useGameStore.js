import { create } from "zustand";
import { MODES } from "@/constants/gameConstants";
import { defaultSettings } from "@/config/defaultSettings";
import { SaveManager, defaultSave } from "@/game/managers/SaveManager";

export const useGameStore = create((set, get) => ({
  screen: "menu",
  mode: MODES[0].id,
  save: defaultSave,
  settings: defaultSettings,
  hud: {
    status: "menu",
    score: 0,
    distance: 0,
    coins: 0,
    combo: 0,
    multiplier: 1,
    energy: 100,
    health: 1,
    biome: "Desert",
    activePowerups: {},
    fps: 60,
    rage: 0,
    boss: null
  },
  achievements: [],
  boot() {
    const save = SaveManager.load();
    set({ save, settings: save.settings });
  },
  setScreen(screen) {
    set({ screen });
  },
  setMode(mode) {
    set({ mode });
  },
  setHud(hud) {
    set({ hud });
  },
  setSettings(patch) {
    const settings = { ...get().settings, ...patch };
    const save = { ...get().save, settings };
    SaveManager.save(save);
    set({ settings, save });
  },
  setSave(save) {
    set({ save, settings: save.settings });
  },
  completeRun(result) {
    set({ save: result.save, achievements: result.achievements, screen: "gameover" });
  },
  buyUpgrade(key, cost) {
    const save = structuredClone(get().save);
    if (save.coins < cost) return false;
    save.coins -= cost;
    if (typeof save.upgrades[key] === "boolean") save.upgrades[key] = true;
    else save.upgrades[key] = (save.upgrades[key] || 0) + 1;
    SaveManager.save(save);
    set({ save });
    return true;
  }
}));
