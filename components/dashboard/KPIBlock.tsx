import React from "react";
import { Card, CardContent, Box, Typography, Avatar } from "@mui/material";

interface KPIBlockProps {
  title: string;
  value: string | number;
  caption: string;
  icon: React.ReactNode;
  iconBg: string;
  valueColor?: string;
}

export default function KPIBlock({ title, value, caption, icon, iconBg, valueColor }: KPIBlockProps) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          <Avatar sx={{ 
            bgcolor: (theme) => theme.palette.mode === "dark" 
              ? `rgba(${
                  iconBg.startsWith("primary") ? "99, 102, 241" :
                  iconBg.startsWith("success") ? "16, 185, 129" :
                  iconBg.startsWith("error") ? "239, 68, 68" :
                  iconBg.startsWith("warning") ? "245, 158, 11" :
                  "6, 182, 212"
                }, 0.15)`
              : `${iconBg}`,
            color: (theme) => theme.palette.mode === "dark"
              ? `${iconBg.replace(".light", ".main")}`
              : "inherit",
            width: 36, 
            height: 36 
          }}>
            {icon}
          </Avatar>
        </Box>
        <Typography variant="h4" sx={{ fontWeight: 700, color: valueColor || "text.primary" }}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {caption}
        </Typography>
      </CardContent>
    </Card>
  );
}