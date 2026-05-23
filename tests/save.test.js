import { SaveManager, defaultSave } from "@/game/managers/SaveManager";

test("run rewards update high score, coins and achievements", () => {
  const result = SaveManager.applyRun(defaultSave, {
    score: 5000,
    distance: 5200,
    coinsCollected: 25,
    bestCombo: 25,
    bossesDefeated: 1,
    damageTaken: 0
  });
  expect(result.save.highScore).toBe(5000);
  expect(result.save.bestDistance).toBe(5200);
  expect(result.save.coins).toBeGreaterThan(25);
  expect(result.unlocked.length).toBeGreaterThan(0);
});
