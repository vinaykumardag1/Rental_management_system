"use client";

import * as React from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { Inter } from "next/font/google";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useThemeStore, PRESET_COLORS, ThemePreset } from "@/lib/themeStore";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const getPalette = (mode: "light" | "dark", preset: ThemePreset) => {
  const isDark = mode === "dark";
  const selectedPreset = PRESET_COLORS[preset] || PRESET_COLORS.indigo;

  return {
    mode,
    primary: {
      ...selectedPreset.primary,
      contrastText: "#ffffff",
    },
    secondary: {
      ...selectedPreset.secondary,
      contrastText: "#ffffff",
    },
    background: {
      default: isDark ? "#0b0f19" : "#f8fafc",
      paper: isDark ? "#111827" : "#ffffff",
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
    divider: isDark ? "rgba(255, 255, 255, 0.08)" : "#e2e8f0",
  };
};

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  const { themeMode, themePreset } = useThemeStore();
  const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeMode = mounted
    ? themeMode === "system"
      ? prefersDarkMode
        ? "dark"
        : "light"
      : themeMode
    : "light";
  const activePreset = mounted ? themePreset : "indigo";

  // Sync mode and colors to DOM HTML attributes and CSS Root variables
  React.useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;
    const isDark = activeMode === "dark";

    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.setAttribute("data-theme", activeMode);
    root.style.colorScheme = activeMode;

    const preset = PRESET_COLORS[activePreset] || PRESET_COLORS.indigo;
    root.style.setProperty("--color-primary-main", preset.primary.main);
    root.style.setProperty("--color-primary-light", preset.primary.light);
    root.style.setProperty("--color-primary-dark", preset.primary.dark);
    root.style.setProperty("--color-secondary-main", preset.secondary.main);
    root.style.setProperty("--bg-default", isDark ? "#0b0f19" : "#f8fafc");
    root.style.setProperty("--bg-paper", isDark ? "#111827" : "#ffffff");
    root.style.setProperty("--text-primary", isDark ? "#f8fafc" : "#0f172a");
    root.style.setProperty("--text-secondary", isDark ? "#94a3b8" : "#475569");
    root.style.setProperty("--border-color", isDark ? "rgba(255, 255, 255, 0.08)" : "#e2e8f0");
  }, [activeMode, activePreset, mounted]);

  const theme = React.useMemo(() => {
    const palette = getPalette(activeMode, activePreset);
    const isDark = activeMode === "dark";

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
        MuiCssBaseline: {
          styleOverrides: {
            body: {
              backgroundColor: isDark ? "#0b0f19" : "#f8fafc",
              color: isDark ? "#f8fafc" : "#0f172a",
              transition: "background-color 0.2s ease, color 0.2s ease",
            },
          },
        },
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
              boxShadow: isDark
                ? "0 4px 20px 0 rgba(0, 0, 0, 0.4)"
                : "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
              border: `1px solid ${theme.palette.divider}`,
              backgroundImage: "none",
              backgroundColor: theme.palette.background.paper,
            }),
          },
        },
        MuiCard: {
          styleOverrides: {
            root: ({ theme }: any) => ({
              borderRadius: 12,
              boxShadow: isDark
                ? "0 4px 20px 0 rgba(0, 0, 0, 0.35)"
                : "0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)",
              border: `1px solid ${theme.palette.divider}`,
              backgroundImage: "none",
              backgroundColor: theme.palette.background.paper,
            }),
          },
        },
        MuiTableCell: {
          styleOverrides: {
            head: ({ theme }: any) => ({
              fontWeight: 600,
              backgroundColor: theme.palette.mode === "dark" ? "#162032" : "#f8fafc",
              color: theme.palette.text.secondary,
              borderBottom: `1px solid ${theme.palette.divider}`,
            }),
            root: ({ theme }: any) => ({
              borderBottom: `1px solid ${theme.palette.divider}`,
            }),
          },
        },
        MuiOutlinedInput: {
          styleOverrides: {
            root: ({ theme }: any) => ({
              backgroundColor: theme.palette.mode === "dark" ? "rgba(11, 15, 25, 0.6)" : "#ffffff",
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: theme.palette.divider,
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: theme.palette.primary.light,
              },
            }),
          },
        },
        MuiDialog: {
          styleOverrides: {
            paper: ({ theme }: any) => ({
              backgroundColor: theme.palette.mode === "dark" ? "#111827" : "#ffffff",
              border: `1px solid ${theme.palette.divider}`,
            }),
          },
        },
        MuiMenu: {
          styleOverrides: {
            paper: ({ theme }: any) => ({
              backgroundColor: theme.palette.mode === "dark" ? "#111827" : "#ffffff",
              border: `1px solid ${theme.palette.divider}`,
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
