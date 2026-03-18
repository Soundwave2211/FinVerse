import { useLocalSearchParams } from "expo-router";
import { GameScreen } from "@/components/game-screen";

export default function GameById() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const gameId = Number(id);

  return <GameScreen gameId={Number.isFinite(gameId) ? gameId : -1} />;
}
