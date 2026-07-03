import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeMode = "light" | "dark" | "system";
export type ThemePreset = "indigo" | "teal" | "violet" | "amber";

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
