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
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

const drawerWidth = 240;

interface Props {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, activePg, availablePGs, setAuth, setActivePg, setAvailablePGs, logout } = useAuthStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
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
        if (userProfile.role === "PG_OWNER") {
          pgs = userProfile.ownedPGs || [];
        } else if (userProfile.role === "MANAGER" || userProfile.role === "STAFF") {
          pgs = userProfile.managedPGs || [];
        }
        
        setAvailablePGs(pgs);

        // If no active PG is set in Zustand, select the first available one
        if (pgs.length > 0 && !activePg) {
          setActivePg(pgs[0]);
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
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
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
  ];

  const drawer = (
    <Box sx={{ bgcolor: "background.paper", height: "100%" }}>
      <Toolbar sx={{ display: "flex", alignItems: "center", justifyContent: "center", py: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: "primary.main", letterSpacing: "-0.5px" }}>
          StayHub CRM
        </Typography>
      </Toolbar>
      <Divider />
      
      {/* Property Switcher for landlords */}
      {user?.role !== "SUPER_ADMIN" && user?.role !== "TENANT" && availablePGs.length > 0 && (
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
                    bgcolor: isActive ? "primary.light" : "transparent",
                    color: isActive ? "primary.contrastText" : "text.secondary",
                    "&:hover": {
                      bgcolor: isActive ? "primary.light" : "action.hover",
                    },
                    "& .MuiListItemIcon-root": {
                      color: isActive ? "primary.contrastText" : "text.secondary",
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
      <Box sx={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
        <CircularProgress size={50} />
      </Box>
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

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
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
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, borderRight: "1px solid #e2e8f0" },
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
