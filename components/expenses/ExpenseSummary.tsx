"use client";

import React from "react";
import { Card, CardContent, Typography, Divider, Box } from "@mui/material";

interface ExpenseSummaryProps {
  totalExpense: number;
  categories: string[];
  categoryTotals: Record<string, number>;
}

export default function ExpenseSummary({
  totalExpense,
  categories,
  categoryTotals,
}: ExpenseSummaryProps) {
  return (
    <Card sx={{ borderRadius: 3, mb: 3 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Total Outflow
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 800, color: "error.main", mb: 2 }}>
          ₹{totalExpense}
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
          Spend by Category
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {categories
            .filter((cat) => categoryTotals[cat] > 0)
            .map((cat) => (
              <Box key={cat} sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">
                  {cat}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  ₹{categoryTotals[cat]}
                </Typography>
              </Box>
            ))}
          {Object.values(categoryTotals).every((t) => t === 0) && (
            <Typography variant="body2" color="text.secondary">
              No expense data recorded.
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}