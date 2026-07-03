"use client";

import * as React from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { Inter } from "next/font/google";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useThemeStore, ThemePreset } from "@/lib/themeStore";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const getPalette = (mode: "light" | "dark", preset: ThemePreset) => {
  const isDark = mode === "dark";
  
  const presets = {
    indigo: {
      primary: {
        main: "#6366f1", // Indigo
        light: "#818cf8",
        dark: "#4f46e5",
        contrastText: "#ffffff",
      },
      secondary: {
        main: "#ec4899", // Pink
        light: "#f472b6",
        dark: "#db2777",
        contrastText: "#ffffff",
      },
    },
    teal: {
      primary: {
        main: "#0d9488", // Teal
        light: "#2dd4bf",
        dark: "#0f766e",
        contrastText: "#ffffff",
      },
      secondary: {
        main: "#10b981", // Emerald
        light: "#34d399",
        dark: "#059669",
        contrastText: "#ffffff",
      },
    },
    violet: {
      primary: {
        main: "#8b5cf6", // Violet
        light: "#a78bfa",
        dark: "#6d28d9",
        contrastText: "#ffffff",
      },
      secondary: {
        main: "#f59e0b", // Amber
        light: "#fbbf24",
        dark: "#d97706",
        contrastText: "#ffffff",
      },
    },
    amber: {
      primary: {
        main: "#d97706", // Amber
        light: "#fbbf24",
        dark: "#b45309",
        contrastText: "#ffffff",
      },
      secondary: {
        main: "#ea580c", // Orange
        light: "#f97316",
        dark: "#c2410c",
        contrastText: "#ffffff",
      },
    },
  };

  const selectedPreset = presets[preset] || presets.indigo;

  return {
    mode,
    primary: selectedPreset.primary,
    secondary: selectedPreset.secondary,
    background: {
      default: isDark ? "#0f172a" : "#f8fafc",
      paper: isDark ? "#1e293b" : "#ffffff",
    },
    text: {
      primary: isDark ? "#f8fafc" : "#0f172a",
      secondary: isDark ? "#94a3b8" : "#475569",
    },
    success: {
      main: "#10b981",
      light: "#34d399",
      dark: "#059669",
    },
    warning: {
      main: "#f59e0b",
      light: "#fbbf24",
      dark: "#d97706",
    },
    error: {
      main: "#ef4444",
      light: "#f87171",
      dark: "#dc2626",
    },
    divider: isDark ? "#334155" : "#e2e8f0",
  };
};

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  const { themeMode, themePreset } = useThemeStore();
  const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // SSR fallback values to prevent hydration errors
  const activeMode = mounted
    ? (themeMode === "system" ? (prefersDarkMode ? "dark" : "light") : themeMode)
    : "light";
  const activePreset = mounted ? themePreset : "indigo";

  const theme = React.useMemo(() => {
    const palette = getPalette(activeMode, activePreset);
    
    return createTheme({
      palette,
      typography: {
        fontFamily: inter.style.fontFamily,
        h1: {
          fontSize: "2.25rem",
          fontWeight: 700,
          letterSpacing: "-0.025em",
        },
        h2: {
          fontSize: "1.875rem",
          fontWeight: 700,
          letterSpacing: "-0.025em",
        },
        h3: {
          fontSize: "1.5rem",
          fontWeight: 600,
          letterSpacing: "-0.025em",
        },
        h4: {
          fontSize: "1.25rem",
          fontWeight: 600,
        },
        h5: {
          fontSize: "1rem",
          fontWeight: 600,
        },
        h6: {
          fontSize: "0.875rem",
          fontWeight: 600,
        },
        body1: {
          fontSize: "1rem",
          lineHeight: 1.5,
        },
        body2: {
          fontSize: "0.875rem",
          lineHeight: 1.43,
        },
        button: {
          textTransform: "none",
          fontWeight: 500,
        },
      },
      shape: {
        borderRadius: 12,
      },
      components: {
        MuiButton: {
          styleOverrides: {
            root: ({ ownerState, theme }: any) => ({
              borderRadius: 8,
              boxShadow: "none",
              fontWeight: 600,
              padding: "8px 16px",
              "&:hover": {
                boxShadow: "none",
                ...(ownerState?.variant === "contained" && ownerState?.color === "primary" && {
                  backgroundColor: theme.palette.primary.dark,
                }),
              },
            }),
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: ({ theme }: any) => ({
              boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
              border: `1px solid ${theme.palette.divider}`,
              backgroundImage: "none",
            }),
          },
        },
        MuiCard: {
          styleOverrides: {
            root: ({ theme }: any) => ({
              borderRadius: 12,
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)",
              border: `1px solid ${theme.palette.divider}`,
              backgroundImage: "none",
            }),
          },
        },
        MuiTableCell: {
          styleOverrides: {
            head: ({ theme }: any) => ({
              fontWeight: 600,
              backgroundColor: theme.palette.mode === "dark" ? "#1e293b" : "#f8fafc",
              color: theme.palette.text.secondary,
              borderBottom: `1px solid ${theme.palette.divider}`,
            }),
            root: ({ theme }: any) => ({
              borderBottom: `1px solid ${theme.palette.divider}`,
            }),
          },
        },
      },
    });
  }, [activeMode, activePreset]);

  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
