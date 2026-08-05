"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { Grid, Typography, Box, Button, CircularProgress, Alert } from "@mui/material";
import {
  Add as AddIcon,
  CloudUpload as ImportIcon,
  FileDownload as ExportIcon,
  Assessment as ReportIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

// Sub Components imports
import ExpenseSummary from "@/components/expenses/ExpenseSummary";
import ExpenseTable from "@/components/expenses/ExpenseTable";
import ExpenseDialog from "@/components/expenses/ExpenseDialog";

const categories = [
  "Electricity", "Water", "Gas", "Groceries", "Vegetables",
  "Milk", "Internet", "StaffSalary", "Maintenance", "Cleaning",
  "Furniture", "Repair", "Medicine", "Transport", "Others",
];

export default function ExpensesPage() {
  const router = useRouter();
  const { activePg } = useAuthStore();
  
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Dialog Toggles
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any>(null);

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

  const handleAddExpenseSubmit = async (formData: any) => {
    if (!activePg?.id) return;
    setError(null);
    try {
      await api.post(`/pg/${activePg.id}/expenses`, formData);
      fetchExpenses();
      setSuccess("Expense logged successfully.");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to log expense.");
      throw err;
    }
  };

  const handleEditExpenseSubmit = async (formData: any) => {
    if (!editingExpense) return;
    setError(null);
    try {
      await api.put(`/pg/${editingExpense.pgId}/expenses/${editingExpense.id}`, formData);
      fetchExpenses();
      setSuccess("Expense updated successfully.");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to update expense.");
      throw err;
    }
  };

  const handleDeleteExpense = async (expense: any) => {
    if (!window.confirm(`Are you sure you want to delete expense "${expense.title}"?`)) return;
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

  // Group calculations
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
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            Please select or add a PG property first.
          </Alert>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Top Banner Control Section */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" }, gap: 2, mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Expense Management
        </Typography>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            variant="contained"
            color="info"
            startIcon={<ReportIcon />}
            onClick={() => router.push(`/reports/monthly?pgId=${activePg?.id || ""}`)}
            size="small"
          >
            Expense PDF Report
          </Button>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<ImportIcon />}
            onClick={() => router.push("/data-hub?tab=expenses")}
            disabled={activePg?.id === "all"}
            size="small"
          >
            Import CSV
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<ExportIcon />}
            onClick={() => router.push("/data-hub?tab=expenses")}
            disabled={activePg?.id === "all"}
            size="small"
          >
            Export CSV
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setAddOpen(true)}
            disabled={activePg?.id === "all"}
            size="small"
          >
            Log Expense
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 4, borderRadius: 2 }}>{success}</Alert>}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Summary Dashboard Block */}
          <Grid size={{ xs: 12, md: 4 }}>
            <ExpenseSummary
              totalExpense={totalExpense}
              categories={categories}
              categoryTotals={categoryTotals}
            />
          </Grid>

          {/* Records Table Block */}
          <Grid size={{ xs: 12, md: 8 }}>
            <ExpenseTable
              expenses={expenses}
              isActivePgAll={activePg?.id === "all"}
              onEdit={(exp) => {
                setEditingExpense(exp);
                setEditOpen(true);
              }}
              onDelete={handleDeleteExpense}
            />
          </Grid>
        </Grid>
      )}

      {/* Creation and Modification Modals */}
      <ExpenseDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAddExpenseSubmit}
        categories={categories}
        titleText="Log PG Expense"
        submitButtonText="Record Outflow"
      />

      <ExpenseDialog
        open={editOpen}
        onClose={() => {
          setEditOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleEditExpenseSubmit}
        categories={categories}
        titleText="Edit PG Expense"
        submitButtonText="Save Changes"
        initialData={editingExpense}
      />
    </DashboardLayout>
  );
}