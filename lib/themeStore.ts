import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeMode = "light" | "dark" | "system";
export type ThemePreset = "indigo" | "teal" | "violet" | "amber";

export const PRESET_COLORS: Record<ThemePreset, { primary: { main: string; light: string; dark: string }; secondary: { main: string; light: string; dark: string } }> = {
  indigo: {
    primary: { main: "#6366f1", light: "#818cf8", dark: "#4f46e5" },
    secondary: { main: "#ec4899", light: "#f472b6", dark: "#db2777" },
  },
  teal: {
    primary: { main: "#0d9488", light: "#2dd4bf", dark: "#0f766e" },
    secondary: { main: "#10b981", light: "#34d399", dark: "#059669" },
  },
  violet: {
    primary: { main: "#8b5cf6", light: "#a78bfa", dark: "#6d28d9" },
    secondary: { main: "#f59e0b", light: "#fbbf24", dark: "#d97706" },
  },
  amber: {
    primary: { main: "#d97706", light: "#fbbf24", dark: "#b45309" },
    secondary: { main: "#ea580c", light: "#f97316", dark: "#c2410c" },
  },
};

interface ThemeState {
  themeMode: ThemeMode;
  themePreset: ThemePreset;
  setThemeMode: (mode: ThemeMode) => void;
  setThemePreset: (preset: ThemePreset) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      themeMode: "system",
      themePreset: "indigo",
      setThemeMode: (themeMode) => set({ themeMode }),
      setThemePreset: (themePreset) => set({ themePreset }),
    }),
    {
      name: "stayhub-theme-store",
    }
  )
);

