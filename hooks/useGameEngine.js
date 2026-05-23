"use client";

import { useEffect, useRef } from "react";
import { GameEngine } from "@/game/engine/GameEngine";
import { useGameStore } from "@/store/useGameStore";

export function useGameEngine(canvasRef) {
  const engineRef = useRef(null);
  const save = useGameStore((state) => state.save);
  const settings = useGameStore((state) => state.settings);
  const mode = useGameStore((state) => state.mode);
  const setHud = useGameStore((state) => state.setHud);
  const completeRun = useGameStore((state) => state.completeRun);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || engineRef.current) return;
    engineRef.current = new GameEngine(canvas, {
      save,
      settings,
      mode,
      onFrame: setHud,
      onGameOver: completeRun
    });
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [canvasRef, completeRun, mode, save, setHud, settings]);

  useEffect(() => {
    engineRef.current?.setSettings(settings);
  }, [settings]);

  return {
    start: (nextMode) => engineRef.current?.start(nextMode || mode),
    pause: () => engineRef.current?.pause(),
    resume: () => engineRef.current?.resume(),
    restart: () => engineRef.current?.start(mode),
    engineRef
  };
}
