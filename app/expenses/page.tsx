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
  IconButton,
} from "@mui/material";
import { Add as AddIcon, ReceiptLong as ExpenseIcon, CloudUpload as ImportIcon, FileDownload as ExportIcon, Edit as EditIcon, Delete as DeleteIcon } from "@mui/icons-material";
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

  // Edit Expense State
  const [editOpen, setEditOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("Groceries");
  const [editDate, setEditDate] = useState(new Date().toISOString().substring(0, 10));
  const [editReference, setEditReference] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  const handleOpenEdit = (expense: any) => {
    setEditingExpense(expense);
    setEditTitle(expense.title);
    setEditAmount(expense.amount.toString());
    setEditCategory(expense.category);
    setEditDate(new Date(expense.date).toISOString().substring(0, 10));
    setEditReference(expense.reference || "");
    setEditDescription(expense.description || "");
    setEditOpen(true);
  };

  const handleCloseEdit = () => {
    setEditOpen(false);
    setEditingExpense(null);
    setEditTitle("");
    setEditAmount("");
    setEditCategory("Groceries");
    setEditDate(new Date().toISOString().substring(0, 10));
    setEditReference("");
    setEditDescription("");
  };

  const handleEditExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExpense) return;
    setEditSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await api.put(`/pg/${editingExpense.pgId}/expenses/${editingExpense.id}`, {
        title: editTitle,
        amount: Number(editAmount),
        category: editCategory,
        date: editDate,
        reference: editReference,
        description: editDescription,
      });
      handleCloseEdit();
      fetchExpenses();
      setSuccess("Expense updated successfully.");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to update expense.");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteExpense = async (expense: any) => {
    if (!window.confirm(`Are you sure you want to delete expense "${expense.title}"?`)) {
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await api.delete(`/pg/${expense.pgId}/expenses/${expense.id}`);
      setSuccess("Expense deleted successfully.");
      fetchExpenses();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to delete expense.");
    }
  };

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
          <Button variant="outlined" color="primary" startIcon={<ImportIcon />} onClick={() => router.push("/data-hub?tab=expenses")} disabled={activePg?.id === "all"}>
            Import CSV
          </Button>
          <Button variant="outlined" color="secondary" startIcon={<ExportIcon />} onClick={() => router.push("/data-hub?tab=expenses")} disabled={activePg?.id === "all"}>
            Export CSV
          </Button>
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={handleOpen} disabled={activePg?.id === "all"}>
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
                      {activePg?.id === "all" && <TableCell>Property</TableCell>}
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
                        {activePg?.id === "all" && <TableCell>{exp.pg?.name || "N/A"}</TableCell>}
                        <TableCell>{exp.category}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "error.main" }}>₹{exp.amount}</TableCell>
                        <TableCell>{new Date(exp.date).toLocaleDateString()}</TableCell>
                        <TableCell>{exp.reference || "N/A"}</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                            <IconButton
                              color="warning"
                              size="small"
                              onClick={() => handleOpenEdit(exp)}
                              title="Edit Expense"
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => handleDeleteExpense(exp)}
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
      {/* Edit Expense Dialog */}
      <Dialog open={editOpen} onClose={handleCloseEdit} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Edit PG Expense</DialogTitle>
        <form onSubmit={handleEditExpenseSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Title / Merchant Name"
                  placeholder="e.g. Milk Supply Mother Dairy"
                  fullWidth
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Amount (₹)"
                  type="number"
                  fullWidth
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Category"
                  fullWidth
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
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
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Reference / Invoice ID (Optional)"
                  fullWidth
                  value={editReference}
                  onChange={(e) => setEditReference(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Description / Comments"
                  fullWidth
                  multiline
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseEdit}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={editSubmitting}>
              {editSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
