import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import Logo from "@/components/Logo";
import {
  Box,
  Divider,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Toolbar,
  Typography,
  ListSubheader,
} from "@mui/material";

interface SidebarProps {
  drawerWidth: number;
  pathname: string;
  user: any;
  activePg: any;
  availablePGs: Array<{ id: string; name: string; address?: string; allowedFeatures?: string[] }>;
  onPgChange: (event: any) => void;
  onNavigate: (path: string) => void;
  menuItems: Array<{ text: string; icon: React.ReactNode; path: string; roles: string[]; featureFlag?: string }>;
}

export default function Sidebar({
  drawerWidth,
  pathname,
  user,
  activePg,
  availablePGs,
  onPgChange,
  onNavigate,
  menuItems,
}: SidebarProps) {
  const { t } = useLanguage();

  return (
    <Box sx={{ bgcolor: "background.paper", height: "100%" }}>
      <Toolbar sx={{ display: "flex", alignItems: "center", justifyContent: "center", py: 2 }}>
        <Logo href="/dashboard" size="md" />
      </Toolbar>
      <Divider />

      {user?.role !== "TENANT" && availablePGs.length > 0 && (() => {
        const getGroup = (pg: { id: string; name: string; address?: string }) => {
          if (pg.id === "all") return "";
          if (!pg.address) return t.otherLocations;
          
          const addressUpper = pg.address.toUpperCase();
          const cities = ["HYDERABAD", "BANGALORE", "BENGALURU", "PUNE", "MUMBAI", "DELHI", "NOIDA", "CHENNAI", "KOLKATA"];
          for (const city of cities) {
            if (addressUpper.includes(city)) {
              return city === "BENGALURU" ? "Bangalore" : city.charAt(0) + city.slice(1).toLowerCase();
            }
          }
          
          const parts = pg.address.split(",");
          if (parts.length > 1) {
            return parts[parts.length - 1].trim();
          }
          return t.otherLocations;
        };

        const groups: Record<string, typeof availablePGs> = {};
        const allOption = availablePGs.find(p => p.id === "all");
        const regularPgs = availablePGs.filter(p => p.id !== "all");

        regularPgs.forEach(pg => {
          const groupName = getGroup(pg);
          if (!groups[groupName]) {
            groups[groupName] = [];
          }
          groups[groupName].push(pg);
        });

        return (
          <Box sx={{ p: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="pg-select-label">{t.activeProperty}</InputLabel>
              <Select
                labelId="pg-select-label"
                id="pg-select"
                value={activePg?.id || ""}
                label={t.activeProperty}
                onChange={onPgChange}
                sx={{ borderRadius: 2 }}
              >
                {allOption && (
                  <MenuItem value="all" sx={{ fontWeight: 600 }}>
                    {t.allProperties}
                  </MenuItem>
                )}
                {Object.entries(groups).map(([groupName, pgs]) => [
                  <ListSubheader key={groupName} sx={{ fontWeight: 700, color: "primary.main", lineHeight: "36px" }}>
                    {groupName}
                  </ListSubheader>,
                  pgs.map((pg) => (
                    <MenuItem key={pg.id} value={pg.id} sx={{ pl: 3 }}>
                      {pg.name}
                    </MenuItem>
                  ))
                ])}
              </Select>
            </FormControl>
          </Box>
        );
      })()}
      <Divider />

      <List sx={{ px: 1 }}>
        {menuItems
          .filter((item) => {
            if (!user) return false;
            if (!item.roles.includes(user.role)) return false;

            // Bypass for Super Admin
            if (user.role === "SUPER_ADMIN") return true;

            // Check if feature is allowed
            if (item.featureFlag) {
              if (activePg?.id === "all") {
                // If "all" view, show only if at least one available PG has the feature enabled
                const hasFeature = availablePGs.some(
                  (pg) => pg.id !== "all" && pg.allowedFeatures?.includes(item.featureFlag!)
                );
                if (!hasFeature) return false;
              } else if (activePg) {
                const allowed = activePg.allowedFeatures || [];
                if (!allowed.includes(item.featureFlag)) {
                  return false;
                }
              }
            }
            return true;
          })
          .map((item) => {
            const isActive = pathname === item.path || pathname.startsWith(item.path + "/");
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => onNavigate(item.path)}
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
}
