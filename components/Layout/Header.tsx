"use client";

import React from "react";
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
} from "@mui/icons-material";
import type { ThemeMode, ThemePreset } from "@/lib/themeStore";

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
  const isProfileOpen = Boolean(profileAnchorEl);
  const isThemeOpen = Boolean(themeAnchorEl);
  const showProfileOption = user?.role === "SUPER_ADMIN" || user?.role === "PG_OWNER" || user?.role === "MANAGER";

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
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={onDrawerToggle}
            sx={{ mr: 2, display: { sm: "none" } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 600 }}>
            {pathname === "/dashboard"
              ? "Dashboard Overview"
              : menuItems.find((item) => pathname.startsWith(item.path))?.text || "StayHub CRM"}
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {activePg && user?.role === "TENANT" && (
              <Typography variant="body2" sx={{ color: "text.secondary", display: { xs: "none", md: "block" } }}>
                Resident at: <strong>{activePg.name}</strong>
              </Typography>
            )}

            <IconButton onClick={onThemeMenuOpen} color="inherit" title="Theme Settings">
              <PaletteIcon />
            </IconButton>

            <IconButton color="inherit">
              <Badge color="secondary" variant="dot">
                <BellIcon />
              </Badge>
            </IconButton>

            <IconButton onClick={onProfileMenuOpen} sx={{ p: 0 }}>
              <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>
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
                    My Profile
                  </MenuItem>
                  <Divider />
                </>
              )}
              <MenuItem onClick={onLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                Logout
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
                Appearance
              </Typography>

              <Divider sx={{ my: 0.5 }} />

              <Box sx={{ px: 2, py: 0.5, display: "flex", gap: 1 }}>
                <IconButton
                  size="small"
                  onClick={() => onThemeModeChange("light")}
                  color={themeMode === "light" ? "primary" : "default"}
                  sx={{ bgcolor: themeMode === "light" ? "action.selected" : "transparent" }}
                  title="Light Mode"
                >
                  <LightIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => onThemeModeChange("dark")}
                  color={themeMode === "dark" ? "primary" : "default"}
                  sx={{ bgcolor: themeMode === "dark" ? "action.selected" : "transparent" }}
                  title="Dark Mode"
                >
                  <DarkIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => onThemeModeChange("system")}
                  color={themeMode === "system" ? "primary" : "default"}
                  sx={{ bgcolor: themeMode === "system" ? "action.selected" : "transparent" }}
                  title="System Theme"
                >
                  <AutoIcon fontSize="small" />
                </IconButton>
              </Box>

              <Divider sx={{ my: 1 }} />

              <Typography variant="subtitle2" sx={{ px: 2, py: 0.5, fontWeight: 600 }}>
                Accent Color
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
