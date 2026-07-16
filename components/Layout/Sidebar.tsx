import React from "react";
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
} from "@mui/material";

interface SidebarProps {
  drawerWidth: number;
  pathname: string;
  user: any;
  activePg: any;
  availablePGs: Array<{ id: string; name: string; address?: string }>;
  onPgChange: (event: any) => void;
  onNavigate: (path: string) => void;
  menuItems: Array<{ text: string; icon: React.ReactNode; path: string; roles: string[] }>;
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
  return (
    <Box sx={{ bgcolor: "background.paper", height: "100%" }}>
      <Toolbar sx={{ display: "flex", alignItems: "center", justifyContent: "center", py: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: "primary.main", letterSpacing: "-0.5px" }}>
          StayHub CRM
        </Typography>
      </Toolbar>
      <Divider />

      {user?.role !== "TENANT" && availablePGs.length > 0 && (
        <Box sx={{ p: 2 }}>
          <FormControl fullWidth size="small">
            <InputLabel id="pg-select-label">Active Property</InputLabel>
            <Select
              labelId="pg-select-label"
              id="pg-select"
              value={activePg?.id || ""}
              label="Active Property"
              onChange={onPgChange}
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
