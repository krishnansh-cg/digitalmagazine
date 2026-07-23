"use client";

import { AppShell, ScreenTransition } from "@/src/components/AppShell";
import { useGame } from "@/src/game/gameContext";
import { GameProvider } from "@/src/game/gameState";
import { SCREEN_MAP } from "@/src/screens/GameScreens";

function Mission() {
  const { state } = useGame();
  const ActiveScreen = SCREEN_MAP[state.currentStage];
  return (
    <AppShell>
      <ScreenTransition stage={state.currentStage}>
        <ActiveScreen />
      </ScreenTransition>
    </AppShell>
  );
}

export function GameApp() {
  return (
    <GameProvider>
      <Mission />
    </GameProvider>
  );
}
