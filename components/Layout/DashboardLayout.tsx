"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  AppBar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Menu,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Badge,
  Avatar,
  CircularProgress,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  MeetingRoom as RoomIcon,
  People as PeopleIcon,
  MonetizationOn as RentIcon,
  ReportProblem as ComplaintIcon,
  Work as StaffIcon,
  Receipt as ExpenseIcon,
  Notifications as BellIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Palette as PaletteIcon,
  LightMode as LightIcon,
  DarkMode as DarkIcon,
  SettingsBrightness as AutoIcon,
  ImportExport as ImportExportIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import { useThemeStore } from "@/lib/themeStore";
import api from "@/lib/api";
import Loader from "@/components/loader/PGLoader";
const drawerWidth = 240;

interface Props {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, activePg, availablePGs, setAuth, setActivePg, setAvailablePGs, logout } = useAuthStore();
  const { themeMode, themePreset, setThemeMode, setThemePreset } = useThemeStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileAnchorEl, setProfileAnchorEl] = useState<null | HTMLElement>(null);
  const [themeAnchorEl, setThemeAnchorEl] = useState<null | HTMLElement>(null);
  const [loading, setLoading] = useState(true);

  // Sync session on load
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await api.get("/auth/me");
        const { user: userProfile } = response.data;
        
        // Populate user details in store
        setAuth(userProfile, token);
        
        // Determine available PGs
        let pgs = [];
        if (userProfile.role === "SUPER_ADMIN") {
          try {
            const pgsRes = await api.get("/pg");
            pgs = pgsRes.data || [];
          } catch (e) {
            console.error("Failed to fetch PGs for SUPER_ADMIN:", e);
          }
        } else if (userProfile.role === "PG_OWNER") {
          pgs = userProfile.ownedPGs || [];
        } else if (userProfile.role === "MANAGER" || userProfile.role === "STAFF") {
          pgs = userProfile.managedPGs || [];
        }
        
        if (userProfile.role === "SUPER_ADMIN") {
          const allPgsOption = { id: "all", name: "All Properties", address: "System-wide" };
          const availableList = [allPgsOption, ...pgs];
          setAvailablePGs(availableList);
          if (!activePg) {
            setActivePg(allPgsOption);
          }
        } else {
          setAvailablePGs(pgs);
          // If no active PG is set in Zustand, select the first available one
          if (pgs.length > 0 && !activePg) {
            setActivePg(pgs[0]);
          }
        }
      } catch (err) {
        console.error("Auth session sync failed:", err);
        logout();
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, []);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setProfileAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileAnchorEl(null);
  };

  const handleThemeMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setThemeAnchorEl(event.currentTarget);
  };

  const handleThemeMenuClose = () => {
    setThemeAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      console.error(e);
    }
    logout();
    router.push("/login");
  };

  const handlePgChange = (event: any) => {
    const pgId = event.target.value;
    const selected = availablePGs.find((pg) => pg.id === pgId);
    if (selected) {
      setActivePg(selected);
    }
  };

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/dashboard", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF", "TENANT"] },
    { text: "Rooms & Beds", icon: <RoomIcon />, path: "/rooms", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF"] },
    { text: "Tenants", icon: <PeopleIcon />, path: "/tenants", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF"] },
    { text: "Rent Ledger", icon: <RentIcon />, path: "/rent", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF", "TENANT"] },
    { text: "Complaints", icon: <ComplaintIcon />, path: "/complaints", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF", "TENANT"] },
    { text: "Staff Management", icon: <StaffIcon />, path: "/staff", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER"] },
    { text: "Expenses", icon: <ExpenseIcon />, path: "/expenses", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER"] },
    { text: "Data Hub", icon: <ImportExportIcon />, path: "/data-hub", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF"] },
  ];

  const drawer = (
    <Box sx={{ bgcolor: "background.paper", height: "100%" }}>
      <Toolbar sx={{ display: "flex", alignItems: "center", justifyContent: "center", py: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: "primary.main", letterSpacing: "-0.5px" }}>
          StayHub CRM
        </Typography>
      </Toolbar>
      <Divider />
      
      {/* Property Switcher for landlords & admin */}
      {user?.role !== "TENANT" && availablePGs.length > 0 && (
        <Box sx={{ p: 2 }}>
          <FormControl fullWidth size="small">
            <InputLabel id="pg-select-label">Active Property</InputLabel>
            <Select
              labelId="pg-select-label"
              id="pg-select"
              value={activePg?.id || ""}
              label="Active Property"
              onChange={handlePgChange}
              sx={{ borderRadius: 2 }}
            >
              {availablePGs.map((pg) => (
                <MenuItem key={pg.id} value={pg.id}>
                  {pg.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      )}
      <Divider />

      <List sx={{ px: 1 }}>
        {menuItems
          .filter((item) => user && item.roles.includes(user.role))
          .map((item) => {
            const isActive = pathname === item.path || pathname.startsWith(item.path + "/");
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => router.push(item.path)}
                  sx={{
                    borderRadius: 2,
                    bgcolor: isActive ? "action.selected" : "transparent",
                    color: isActive ? "primary.main" : "text.secondary",
                    "&:hover": {
                      bgcolor: isActive ? "action.selected" : "action.hover",
                    },
                    "& .MuiListItemIcon-root": {
                      color: isActive ? "primary.main" : "text.secondary",
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} slotProps={{ primary: { sx: { fontWeight: isActive ? 600 : 500 } } }} />
                </ListItemButton>
              </ListItem>
            );
          })}
      </List>
    </Box>
  );

  if (loading) {
    return (
      <Loader />
    );
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <CssBaseline />
      
      {/* Top Header AppBar */}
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
            onClick={handleDrawerToggle}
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

            {/* Theme Toggle Button */}
            <IconButton onClick={handleThemeMenuOpen} color="inherit" title="Theme Settings">
              <PaletteIcon />
            </IconButton>

            <IconButton color="inherit">
              <Badge color="secondary" variant="dot">
                <BellIcon />
              </Badge>
            </IconButton>

            <IconButton onClick={handleProfileMenuOpen} sx={{ p: 0 }}>
              <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>
                {user?.name.substring(0, 1).toUpperCase()}
              </Avatar>
            </IconButton>

            {/* Profile Dropdown Menu */}
            <Menu
              anchorEl={profileAnchorEl}
              open={Boolean(profileAnchorEl)}
              onClose={handleProfileMenuClose}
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
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>

            {/* Theme Settings Dropdown Menu */}
            <Menu
              anchorEl={themeAnchorEl}
              open={Boolean(themeAnchorEl)}
              onClose={handleThemeMenuClose}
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
                  onClick={() => setThemeMode("light")}
                  color={themeMode === "light" ? "primary" : "default"}
                  sx={{ bgcolor: themeMode === "light" ? "action.selected" : "transparent" }}
                  title="Light Mode"
                >
                  <LightIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => setThemeMode("dark")}
                  color={themeMode === "dark" ? "primary" : "default"}
                  sx={{ bgcolor: themeMode === "dark" ? "action.selected" : "transparent" }}
                  title="Dark Mode"
                >
                  <DarkIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => setThemeMode("system")}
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

              <MenuItem onClick={() => { setThemePreset("indigo"); }} selected={themePreset === "indigo"}>
                <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "#6366f1", mr: 1.5 }} />
                <Typography variant="body2">Indigo</Typography>
              </MenuItem>
              <MenuItem onClick={() => { setThemePreset("teal"); }} selected={themePreset === "teal"}>
                <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "#0d9488", mr: 1.5 }} />
                <Typography variant="body2">Teal</Typography>
              </MenuItem>
              <MenuItem onClick={() => { setThemePreset("violet"); }} selected={themePreset === "violet"}>
                <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "#8b5cf6", mr: 1.5 }} />
                <Typography variant="body2">Violet</Typography>
              </MenuItem>
              <MenuItem onClick={() => { setThemePreset("amber"); }} selected={themePreset === "amber"}>
                <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: "#d97706", mr: 1.5 }} />
                <Typography variant="body2">Amber</Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Navigation Drawer Drawer */}
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, borderRight: "1px solid", borderColor: "divider" },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Core Main content container */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          bgcolor: "background.default",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Toolbar />
        <Box sx={{ flexGrow: 1 }}>{children}</Box>
      </Box>
    </Box>
  );
}
