"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  IconButton,
  Typography,
} from "@mui/material";
import { Edit as EditIcon, Delete as DeleteIcon } from "@mui/icons-material";

interface ExpenseTableProps {
  expenses: any[];
  isActivePgAll: boolean;
  onEdit: (expense: any) => void;
  onDelete: (expense: any) => void;
}

export default function ExpenseTable({
  expenses,
  isActivePgAll,
  onEdit,
  onDelete,
}: ExpenseTableProps) {
  if (expenses.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 10 }}>
        <Typography color="text.secondary">No expense transactions recorded yet.</Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper} sx={{ borderRadius: 3, overflowX: "auto" }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Title</TableCell>
            {isActivePgAll && <TableCell>Property</TableCell>}
            <TableCell>Category</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Reference</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {expenses.map((exp) => (
            <TableRow key={exp.id}>
              <TableCell sx={{ fontWeight: 600 }}>{exp.title}</TableCell>
              {isActivePgAll && <TableCell>{exp.pg?.name || "N/A"}</TableCell>}
              <TableCell>{exp.category}</TableCell>
              <TableCell sx={{ fontWeight: 700, color: "error.main" }}>₹{exp.amount}</TableCell>
              <TableCell>{new Date(exp.date).toLocaleDateString()}</TableCell>
              <TableCell>{exp.reference || "N/A"}</TableCell>
              <TableCell align="right">
                <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                  <IconButton
                    color="warning"
                    size="small"
                    onClick={() => onEdit(exp)}
                    title="Edit Expense"
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    color="error"
                    size="small"
                    onClick={() => onDelete(exp)}
                    title="Delete Expense"
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}