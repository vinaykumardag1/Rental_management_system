"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Select,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Notifications as BellIcon,
  Logout as LogoutIcon,
  Palette as PaletteIcon,
  LightMode as LightIcon,
  DarkMode as DarkIcon,
  SettingsBrightness as AutoIcon,
  Person as PersonIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
} from "@mui/icons-material";
import type { ThemeMode, ThemePreset } from "@/lib/themeStore";
import { LANGUAGE_OPTIONS, useLanguage } from "@/components/LanguageProvider";

interface HeaderProps {
  drawerWidth: number;
  pathname: string;
  user: any;
  activePg: any;
  menuItems: Array<{ text: string; icon: React.ReactNode; path: string; roles: string[] }>;
  profileAnchorEl: null | HTMLElement;
  themeAnchorEl: null | HTMLElement;
  themeMode: ThemeMode;
  themePreset: ThemePreset;
  onDrawerToggle: () => void;
  onProfileMenuOpen: (event: React.MouseEvent<HTMLElement>) => void;
  onProfileMenuClose: () => void;
  onThemeMenuOpen: (event: React.MouseEvent<HTMLElement>) => void;
  onThemeMenuClose: () => void;
  onLogout: () => void;
  onThemeModeChange: (mode: ThemeMode) => void;
  onThemePresetChange: (preset: ThemePreset) => void;
}

export default function Header({
  drawerWidth,
  pathname,
  user,
  activePg,
  menuItems,
  profileAnchorEl,
  themeAnchorEl,
  themeMode,
  themePreset,
  onDrawerToggle,
  onProfileMenuOpen,
  onProfileMenuClose,
  onThemeMenuOpen,
  onThemeMenuClose,
  onLogout,
  onThemeModeChange,
  onThemePresetChange,
}: HeaderProps) {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const isProfileOpen = Boolean(profileAnchorEl);
  const isThemeOpen = Boolean(themeAnchorEl);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const showProfileOption = user?.role === "SUPER_ADMIN" || user?.role === "PG_OWNER" || user?.role === "MANAGER";
const toggleFullscreen = async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (err) {
    console.error("Fullscreen error:", err);
  }
};
useEffect(() => {
  const handleFullscreenChange = () => {
    setIsFullscreen(Boolean(document.fullscreenElement));
  };

  document.addEventListener("fullscreenchange", handleFullscreenChange);

  return () => {
    document.removeEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );
  };
}, []);
  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: "background.paper",
          color: "text.primary",
          boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between", px: { xs: 1.5, sm: 3 } }}>
          <Box sx={{ display: "flex", alignItems: "center", overflow: "hidden", minWidth: 0, mr: 1 }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={onDrawerToggle}
              sx={{ mr: 1, display: { sm: "none" } }}
            >
              <MenuIcon />
            </IconButton>

            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{
                fontWeight: 700,
                fontSize: { xs: "0.95rem", sm: "1.2rem" },
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {pathname === "/dashboard"
                ? t.dashboardOverview
                : menuItems.find((item) => pathname.startsWith(item.path))?.text || t.stayHubCrm}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1.5 }, flexShrink: 0 }}>
            {activePg && user?.role === "TENANT" && (
              <Typography variant="body2" sx={{ color: "text.secondary", display: { xs: "none", md: "block" } }}>
                {t.residentAt} <strong>{activePg.name}</strong>
              </Typography>
            )}

            <Select
              value={language}
              onChange={(event) => setLanguage(event.target.value as typeof language)}
              size="small"
              sx={{
                minWidth: { xs: 80, sm: 110 },
                fontSize: { xs: 12, sm: 14 },
                borderRadius: 2,
                height: 36,
                "& .MuiSelect-select": { py: 0.5, px: 1 },
              }}
              aria-label={t.language}
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={{ fontSize: 13 }}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>

            <IconButton
              onClick={toggleFullscreen}
              color="inherit"
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
            </IconButton>

            <IconButton onClick={onThemeMenuOpen} color="inherit" title={t.themeSettings} size="small">
              <PaletteIcon fontSize="small" />
            </IconButton>

            <IconButton color="inherit" size="small">
              <Badge color="secondary" variant="dot">
                <BellIcon fontSize="small" />
              </Badge>
            </IconButton>

            <IconButton onClick={onProfileMenuOpen} sx={{ p: 0, ml: 0.5 }}>
              <Avatar sx={{ bgcolor: "primary.main", width: 34, height: 34, fontSize: 14, fontWeight: 700 }}>
                {user?.name?.substring(0, 1).toUpperCase()}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={profileAnchorEl}
              open={isProfileOpen}
              onClose={onProfileMenuClose}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            >
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  {user?.name}
                </Typography>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  {user?.role}
                </Typography>
              </Box>
              <Divider />
              {showProfileOption && (
                <>
                  <MenuItem onClick={() => {
                    onProfileMenuClose();
                    const slug = user?.name ? encodeURIComponent(user.name.toLowerCase().replace(/\s+/g, "-")) : "";
                    router.push(`/profile/${slug}`);
                  }}>
                    <ListItemIcon>
                      <PersonIcon fontSize="small" />
                    </ListItemIcon>
                    {t.myProfile}
                  </MenuItem>
                  <Divider />
                </>
              )}
              <MenuItem onClick={onLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                {t.logout}
              </MenuItem>
            </Menu>

            <Menu
              anchorEl={themeAnchorEl}
              open={isThemeOpen}
              onClose={onThemeMenuClose}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              slotProps={{ paper: { sx: { width: 220, p: 1 } } }}
            >
              <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 600 }}>
                {t.appearance}
              </Typography>

              <Divider sx={{ my: 0.5 }} />

              <Box sx={{ px: 2, py: 0.5, display: "flex", gap: 1 }}>
                <IconButton
                  size="small"
                  onClick={() => onThemeModeChange("light")}
                  color={themeMode === "light" ? "primary" : "default"}
                  sx={{ bgcolor: themeMode === "light" ? "action.selected" : "transparent" }}
                  title={t.lightMode}
                >
                  <LightIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => onThemeModeChange("dark")}
                  color={themeMode === "dark" ? "primary" : "default"}
                  sx={{ bgcolor: themeMode === "dark" ? "action.selected" : "transparent" }}
                  title={t.darkMode}
                >
                  <DarkIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => onThemeModeChange("system")}
                  color={themeMode === "system" ? "primary" : "default"}
                  sx={{ bgcolor: themeMode === "system" ? "action.selected" : "transparent" }}
                  title={t.systemTheme}
                >
                  <AutoIcon fontSize="small" />
                </IconButton>
              </Box>

              <Divider sx={{ my: 1 }} />

              <Typography variant="subtitle2" sx={{ px: 2, py: 0.5, fontWeight: 600 }}>
                {t.accentColor}
              </Typography>

              <MenuItem onClick={() => onThemePresetChange("indigo")} selected={themePreset === "indigo"}>
                <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "#6366f1", mr: 1.5 }} />
                <Typography variant="body2">Indigo</Typography>
              </MenuItem>
              <MenuItem onClick={() => onThemePresetChange("teal")} selected={themePreset === "teal"}>
                <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "#0d9488", mr: 1.5 }} />
                <Typography variant="body2">Teal</Typography>
              </MenuItem>
              <MenuItem onClick={() => onThemePresetChange("violet")} selected={themePreset === "violet"}>
                <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "#8b5cf6", mr: 1.5 }} />
                <Typography variant="body2">Violet</Typography>
              </MenuItem>
              <MenuItem onClick={() => onThemePresetChange("amber")} selected={themePreset === "amber"}>
                <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "#d97706", mr: 1.5 }} />
                <Typography variant="body2">Amber</Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
    </>
  );
}
