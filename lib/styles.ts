import { StyleSheet } from "react-native";

export type ThemePalette = {
  appBg: string;
  surface: string;
  surfaceSoft: string;
  accent: string;
  accentWarm: string;
  text: string;
  textMuted: string;
  border: string;
  success: string;
  danger: string;
};

export const themePalettes = {
  dark: {
    appBg: "#03111f",
    surface: "#0a2236",
    surfaceSoft: "#10324c",
    accent: "#2dd4bf",
    accentWarm: "#fb7185",
    text: "#e2f2ff",
    textMuted: "#93abc4",
    border: "#1f4667",
    success: "#34d399",
    danger: "#f87171",
  },
  light: {
    appBg: "#f3f8ff",
    surface: "#ffffff",
    surfaceSoft: "#edf4ff",
    accent: "#0ea5e9",
    accentWarm: "#f43f5e",
    text: "#0f172a",
    textMuted: "#475569",
    border: "#cfe0f5",
    success: "#059669",
    danger: "#dc2626",
  },
  oceanBlue: {
    appBg: "#041421",
    surface: "#0b2940",
    surfaceSoft: "#123955",
    accent: "#38bdf8",
    accentWarm: "#f97316",
    text: "#e0f2fe",
    textMuted: "#9cc7df",
    border: "#1f4a68",
    success: "#22c55e",
    danger: "#ef4444",
  },
  rubyRed: {
    appBg: "#1a0b12",
    surface: "#34101f",
    surfaceSoft: "#4a162d",
    accent: "#fb7185",
    accentWarm: "#f59e0b",
    text: "#ffe4ea",
    textMuted: "#f1a5b5",
    border: "#6a2842",
    success: "#34d399",
    danger: "#fda4af",
  },
} as const;

export type ThemeId = keyof typeof themePalettes;

export const defaultColors = themePalettes.dark;

export function getCommonStyles(colors: ThemePalette) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.appBg,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 30,
      gap: 14,
    },
    heroCard: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 20,
      padding: 20,
      overflow: "hidden",
    },
    title: {
      fontSize: 30,
      fontWeight: "800",
      color: colors.text,
      letterSpacing: 0.2,
    },
    subtitle: {
      marginTop: 8,
      fontSize: 16,
      lineHeight: 24,
      color: colors.textMuted,
    },
    card: {
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 16,
      gap: 8,
    },
    cardTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
    },
    cardText: {
      fontSize: 15,
      color: colors.textMuted,
      lineHeight: 22,
    },
    paragraphText: {
      fontSize: 15,
      color: colors.textMuted,
      lineHeight: 24,
      marginBottom: 8,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 2,
    },
    listItem: {
      fontSize: 15,
      color: colors.textMuted,
      lineHeight: 22,
    },
    pointText: {
      fontSize: 15,
      color: colors.textMuted,
      lineHeight: 23,
      paddingLeft: 2,
    },
    badge: {
      alignSelf: "flex-start",
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 6,
      backgroundColor: "rgba(45, 212, 191, 0.12)",
      borderWidth: 1,
      borderColor: "rgba(45, 212, 191, 0.4)",
    },
    badgeText: {
      color: colors.accent,
      fontWeight: "700",
      fontSize: 12,
    },
    metaRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    metaPill: {
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 6,
      backgroundColor: "rgba(251, 113, 133, 0.14)",
      borderColor: "rgba(251, 113, 133, 0.35)",
      borderWidth: 1,
    },
    metaPillText: {
      color: "#ffd7df",
      fontSize: 12,
      fontWeight: "600",
    },
    button: {
      marginTop: 6,
      backgroundColor: colors.accent,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      alignItems: "center",
    },
    buttonDisabled: {
      opacity: 0.45,
    },
    buttonText: {
      color: "#072028",
      fontSize: 16,
      fontWeight: "700",
    },
    outlineButton: {
      borderColor: colors.accent,
      borderWidth: 1,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      alignItems: "center",
    },
    outlineButtonText: {
      color: colors.accent,
      fontSize: 16,
      fontWeight: "700",
    },
    buttonRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
    },
    rowBetween: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
    },
    miniButton: {
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 14,
      backgroundColor: "rgba(3, 17, 31, 0.55)",
    },
    miniButtonText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "600",
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      color: colors.text,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 12,
      fontSize: 16,
    },
    helperText: {
      color: colors.danger,
      fontSize: 14,
    },
    successText: {
      color: colors.success,
      fontSize: 14,
    },
    quizBlock: {
      gap: 8,
      marginTop: 10,
    },
    quizQuestion: {
      fontSize: 15,
      color: colors.text,
      fontWeight: "600",
      lineHeight: 22,
    },
    quizOption: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 12,
      backgroundColor: "rgba(3, 17, 31, 0.45)",
    },
    quizOptionSelected: {
      borderColor: colors.accent,
      backgroundColor: "rgba(45, 212, 191, 0.12)",
    },
    quizOptionCorrect: {
      borderColor: colors.success,
      backgroundColor: "rgba(52, 211, 153, 0.16)",
    },
    quizOptionWrong: {
      borderColor: colors.danger,
      backgroundColor: "rgba(248, 113, 113, 0.12)",
    },
    quizOptionText: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    quizExplanation: {
      fontSize: 13,
      color: colors.textMuted,
      lineHeight: 20,
    },
  });
}
