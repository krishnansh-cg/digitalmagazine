import { DANGERS } from "@/src/data/missionData";
import { useGame } from "@/src/game/gameContext";

export function useMission() {
  const game = useGame();
  const danger = DANGERS.find((item) => item.id === game.state.selectedDanger) ?? DANGERS[0];
  return { ...game, danger };
}
