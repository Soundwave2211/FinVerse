export type GameDifficulty = "Beginner" | "Intermediate" | "Advanced";

export function getDifficultyTone(difficulty: GameDifficulty) {
  if (difficulty === "Beginner") {
    return {
      backgroundColor: "rgba(34, 197, 94, 0.16)",
      borderColor: "rgba(34, 197, 94, 0.42)",
      textColor: "#bbf7d0",
    };
  }

  if (difficulty === "Intermediate") {
    return {
      backgroundColor: "rgba(250, 204, 21, 0.16)",
      borderColor: "rgba(250, 204, 21, 0.42)",
      textColor: "#fde68a",
    };
  }

  return {
    backgroundColor: "rgba(239, 68, 68, 0.16)",
    borderColor: "rgba(239, 68, 68, 0.42)",
    textColor: "#fecaca",
  };
}
