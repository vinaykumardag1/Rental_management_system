import React from "react";
import { Paper, Typography, Divider, Box } from "@mui/material";
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from "recharts";

interface RevenueChartProps {
  title: string;
  data: any[];
}

export default function RevenueChart({ title, data }: RevenueChartProps) {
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
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip formatter={(value) => value !== undefined && value !== null ? `₹${Number(value).toLocaleString()}` : ""} />
              <Legend />
              <Bar dataKey="revenue" fill="var(--color-primary-main, #6366f1)" name="Revenue" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill="#f43f5e" name="Expenses" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      ) : (
        <Box sx={{ display: "flex", height: 300, alignItems: "center", justifyContent: "center" }}>
          <Typography variant="body2" color="text.secondary">No historical data available yet</Typography>
        </Box>
      )}
    </Paper>
  );
}