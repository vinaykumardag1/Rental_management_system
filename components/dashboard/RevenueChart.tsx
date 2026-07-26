import React from "react";
import { Paper, Typography, Divider, Box, useTheme } from "@mui/material";
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from "recharts";

interface RevenueChartProps {
  title: string;
  data: any[];
}

export default function RevenueChart({ title, data }: RevenueChartProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Paper sx={{ p: 3, height: "100%", minHeight: 400, borderRadius: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
        {title}
      </Typography>
      <Divider sx={{ mb: 3 }} />
      {data && data.length > 0 ? (
        <Box sx={{ width: "100%", height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#334155" : "#e2e8f0"} />
              <XAxis dataKey="name" stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary }} />
              <YAxis stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary }} />
              <Tooltip
                formatter={(value) => (value !== undefined && value !== null ? `₹${Number(value).toLocaleString()}` : "")}
                contentStyle={{
                  backgroundColor: isDark ? "#1e293b" : "#ffffff",
                  borderColor: isDark ? "#334155" : "#e2e8f0",
                  borderRadius: "8px",
                  color: isDark ? "#f8fafc" : "#0f172a",
                  boxShadow: isDark ? "0 4px 20px rgba(0,0,0,0.5)" : "0 4px 6px -1px rgba(0,0,0,0.1)",
                }}
                itemStyle={{ color: isDark ? "#f8fafc" : "#0f172a" }}
              />
              <Legend wrapperStyle={{ color: theme.palette.text.primary }} />
              <Bar dataKey="revenue" fill={theme.palette.primary.main} name="Revenue" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill={theme.palette.error.main} name="Expenses" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      ) : (
        <Box sx={{ display: "flex", height: 300, alignItems: "center", justifyContent: "center" }}>
          <Typography variant="body2" color="text.secondary">
            No historical data available yet
          </Typography>
        </Box>
      )}
    </Paper>
  );
}