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
          <Avatar sx={{ bgcolor: iconBg, width: 36, height: 36 }}>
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