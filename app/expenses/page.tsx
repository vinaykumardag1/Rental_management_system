"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Divider,
} from "@mui/material";
import { Add as AddIcon, ReceiptLong as ExpenseIcon, CloudUpload as ImportIcon, FileDownload as ExportIcon } from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

const categories = [
  "Electricity",
  "Water",
  "Gas",
  "Groceries",
  "Vegetables",
  "Milk",
  "Internet",
  "StaffSalary",
  "Maintenance",
  "Cleaning",
  "Furniture",
  "Repair",
  "Medicine",
  "Transport",
  "Others",
];

export default function ExpensesPage() {
  const router = useRouter();
  const { activePg } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Dialog State
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchExpenses = async () => {
    if (!activePg?.id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/pg/${activePg.id}/expenses`);
      setExpenses(response.data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch expenses logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [activePg?.id]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setTitle("");
    setAmount("");
    setCategory("Groceries");
    setDate(new Date().toISOString().substring(0, 10));
    setReference("");
    setDescription("");
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id) return;
    setSubmitting(true);
    setError(null);

    try {
      await api.post(`/pg/${activePg.id}/expenses`, {
        title,
        amount: Number(amount),
        category,
        date,
        reference,
        description,
      });
      handleClose();
      fetchExpenses();
      setSuccess("Expense logged successfully.");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to log expense.");
    } finally {
      setSubmitting(false);
    }
  };

  // Group expenses by category
  const categoryTotals = categories.reduce((acc, cat) => {
    acc[cat] = expenses
      .filter((exp) => exp.category === cat)
      .reduce((sum, exp) => sum + Number(exp.amount), 0);
    return acc;
  }, {} as Record<string, number>);

  const totalExpense = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);

  if (!activePg?.id) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Alert severity="info" sx={{ borderRadius: 2 }}>Please select or add a PG property first.</Alert>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Expense Management
        </Typography>
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button variant="outlined" color="primary" startIcon={<ImportIcon />} onClick={() => router.push("/data-hub?tab=expenses")}>
            Import CSV
          </Button>
          <Button variant="outlined" color="secondary" startIcon={<ExportIcon />} onClick={() => router.push("/data-hub?tab=expenses")}>
            Export CSV
          </Button>
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={handleOpen}>
            Log Expense
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 4, borderRadius: 2 }}>
          {success}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Left panel: aggregate spend summary */}
          <Grid size={{ xs: 12, md: 4 }}>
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
          </Grid>

          {/* Right panel: list of expenses */}
          <Grid size={{ xs: 12, md: 8 }}>
            {expenses.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 10 }}>
                <Typography color="text.secondary">No expense transactions recorded yet.</Typography>
              </Box>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Title</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Reference</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {expenses.map((exp) => (
                      <TableRow key={exp.id}>
                        <TableCell sx={{ fontWeight: 600 }}>{exp.title}</TableCell>
                        <TableCell>{exp.category}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "error.main" }}>₹{exp.amount}</TableCell>
                        <TableCell>{new Date(exp.date).toLocaleDateString()}</TableCell>
                        <TableCell>{exp.reference || "N/A"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Grid>
        </Grid>
      )}

      {/* Log Expense Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Log PG Expense</DialogTitle>
        <form onSubmit={handleAddExpense}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Title / Merchant Name"
                  placeholder="e.g. Milk Supply Mother Dairy"
                  fullWidth
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Amount (₹)"
                  type="number"
                  fullWidth
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Category"
                  fullWidth
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Date"
                  type="date"
                  fullWidth
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Reference / Invoice ID (Optional)"
                  fullWidth
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Description / Comments"
                  fullWidth
                  multiline
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? "Logging..." : "Record Outflow"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
