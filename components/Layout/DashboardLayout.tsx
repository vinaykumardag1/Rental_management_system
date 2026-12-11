"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Box, CssBaseline, Drawer, Toolbar } from "@mui/material";
import {
  Dashboard as DashboardIcon,
  MeetingRoom as RoomIcon,
  People as PeopleIcon,
  MonetizationOn as RentIcon,
  ReportProblem as ComplaintIcon,
  Receipt as ExpenseIcon,
  ImportExport as ImportExportIcon,
  WhatsApp as WhatsAppIcon,
  Badge as StaffIcon,
  Notifications as NotificationsIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import { useThemeStore } from "@/lib/themeStore";
import api from "@/lib/api";
import Loader from "@/components/loader/PGLoader";
import Header from "@/components/Layout/Header";
import Sidebar from "@/components/Layout/Sidebar";
import { useLanguage } from "@/components/LanguageProvider";

const drawerWidth = 240;

interface Props {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, activePg, availablePGs, setAuth, setActivePg, setAvailablePGs, logout } = useAuthStore();
  const { themeMode, themePreset, setThemeMode, setThemePreset } = useThemeStore();
  const { t } = useLanguage();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileAnchorEl, setProfileAnchorEl] = useState<null | HTMLElement>(null);
  const [themeAnchorEl, setThemeAnchorEl] = useState<null | HTMLElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await api.get("/auth/me");
        const { user: userProfile } = response.data;

        setAuth(userProfile, token);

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
        } else if (userProfile.role === "TENANT") {
          try {
            const pgsRes = await api.get("/pg");
            pgs = pgsRes.data || [];
          } catch (e) {
            console.error("Failed to fetch PGs for TENANT:", e);
          }
        }

        const allPgsOption = { id: "all", name: "All Properties", address: "Global Portfolio" };
        const availableList = pgs.length > 1 ? [allPgsOption, ...pgs] : pgs;
        setAvailablePGs(availableList);
        const activeStillValid = activePg && availableList.some((pg: any) => pg.id === activePg.id);
        if (availableList.length > 0 && !activeStillValid) {
          setActivePg(availableList[0]);
        } else if (availableList.length === 0 && activePg) {
          setActivePg(null);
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
    setMobileOpen((prev) => !prev);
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
    { text: t.dashboard, icon: <DashboardIcon />, path: "/dashboard", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF", "TENANT"] },
    { text: t.roomsAndBeds, icon: <RoomIcon />, path: "/rooms", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF"] },
    { text: t.tenants, icon: <PeopleIcon />, path: "/tenants", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF"] },
    { text: t.rentLedger, icon: <RentIcon />, path: "/rent", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF", "TENANT"] },
    { text: t.complaints, icon: <ComplaintIcon />, path: "/complaints", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF", "TENANT"] },
    { text: "Notifications", icon: <NotificationsIcon />, path: "/notifications", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF", "TENANT"] },
    { text: t.expenses, icon: <ExpenseIcon />, path: "/expenses", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER"] },
    { text: t.staff, icon: <StaffIcon />, path: "/staff", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER"], featureFlag: "STAFF_MANAGEMENT" },
    { text: t.whatsapp, icon: <WhatsAppIcon />, path: "/whatsapp", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER"], featureFlag: "WHATSAPP" },
    { text: t.dataHub, icon: <ImportExportIcon />, path: "/data-hub", roles: ["SUPER_ADMIN", "PG_OWNER", "MANAGER", "STAFF"] },
  ];

  if (loading) {
    return <Loader />;
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <CssBaseline />

      <Header
        drawerWidth={drawerWidth}
        pathname={pathname}
        user={user}
        activePg={activePg}
        menuItems={menuItems}
        profileAnchorEl={profileAnchorEl}
        themeAnchorEl={themeAnchorEl}
        themeMode={themeMode}
        themePreset={themePreset}
        onDrawerToggle={handleDrawerToggle}
        onProfileMenuOpen={handleProfileMenuOpen}
        onProfileMenuClose={handleProfileMenuClose}
        onThemeMenuOpen={handleThemeMenuOpen}
        onThemeMenuClose={handleThemeMenuClose}
        onLogout={handleLogout}
        onThemeModeChange={(mode) => setThemeMode(mode)}
        onThemePresetChange={(preset) => setThemePreset(preset)}
      />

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
          <Sidebar
            drawerWidth={drawerWidth}
            pathname={pathname}
            user={user}
            activePg={activePg}
            availablePGs={availablePGs}
            onPgChange={handlePgChange}
            onNavigate={(path) => {
              setMobileOpen(false);
              router.push(path);
            }}
            menuItems={menuItems}
          />
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, borderRight: "1px solid", borderColor: "divider" },
          }}
          open
        >
          <Sidebar
            drawerWidth={drawerWidth}
            pathname={pathname}
            user={user}
            activePg={activePg}
            availablePGs={availablePGs}
            onPgChange={handlePgChange}
            onNavigate={(path) => router.push(path)}
            menuItems={menuItems}
          />
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          width: { xs: "100%", sm: `calc(100% - ${drawerWidth}px)` },
          maxWidth: "100vw",
          overflowX: "hidden",
          bgcolor: "background.default",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Toolbar />
        <Box sx={{ flexGrow: 1, width: "100%", overflowX: "hidden" }}>{children}</Box>
      </Box>
    </Box>
  );
}
