import { rectsOverlap, clamp, lerp } from "@/utils/math";

test("rectsOverlap detects overlapping boxes", () => {
  expect(rectsOverlap({ x: 0, y: 0, width: 20, height: 20 }, { x: 10, y: 10, width: 10, height: 10 })).toBe(true);
  expect(rectsOverlap({ x: 0, y: 0, width: 20, height: 20 }, { x: 30, y: 30, width: 10, height: 10 })).toBe(false);
});

test("math helpers are deterministic", () => {
  expect(clamp(12, 0, 10)).toBe(10);
  expect(lerp(10, 20, 0.5)).toBe(15);
});
