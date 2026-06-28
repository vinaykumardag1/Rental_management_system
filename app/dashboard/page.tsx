"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Divider,
  Paper,
  Alert,
  Avatar,
} from "@mui/material";
import {
  People as PeopleIcon,
  Bed as BedIcon,
  MonetizationOn as IncomeIcon,
  LocalAtm as ExpenseIcon,
  ReportProblem as ComplaintIcon,
  DirectionsRun as VisitorIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const { activePg, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      if (!activePg?.id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await api.get(`/pg/${activePg.id}/dashboard`);
        setStats(response.data);
      } catch (err: any) {
        console.error("Fetch dashboard error:", err);
        setError("Failed to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [activePg?.id]);

  if (!activePg?.id && !loading) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            Welcome, {user?.name}! Please create your first PG property under settings/rooms to view your dashboard.
          </Alert>
        </Box>
      </DashboardLayout>
    );
  }

  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {error && (
        <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* KPI Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Card 1: Active Tenants */}
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Tenants
                </Typography>
                <Avatar sx={{ bgcolor: "primary.light", width: 36, height: 36 }}>
                  <PeopleIcon fontSize="small" />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {stats?.tenants?.active || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Active Residents
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 2: Occupancy */}
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Beds Occupied
                </Typography>
                <Avatar sx={{ bgcolor: "success.light", width: 36, height: 36 }}>
                  <BedIcon fontSize="small" />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {stats?.beds?.occupied || 0} / {stats?.beds?.total || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {stats?.beds?.vacant || 0} Vacant Beds
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 3: Revenue Collected */}
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.8 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Collected (Month)
                </Typography>
                <Avatar sx={{ bgcolor: "info.light", width: 36, height: 36 }}>
                  <IncomeIcon fontSize="small" />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: "success.main" }}>
                ₹{stats?.rent?.collected || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Total Invoiced: ₹{stats?.rent?.totalInvoiced || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 4: Pending Rent */}
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Pending Rent
                </Typography>
                <Avatar sx={{ bgcolor: "error.light", width: 36, height: 36 }}>
                  <IncomeIcon fontSize="small" />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: "error.main" }}>
                ₹{stats?.rent?.pending || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Outstanding Collections
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 5: Expenses */}
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Expenses (Month)
                </Typography>
                <Avatar sx={{ bgcolor: "warning.light", width: 36, height: 36 }}>
                  <ExpenseIcon fontSize="small" />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                ₹{stats?.expenses?.monthly || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Utility & Kitchen Outflow
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Analytics Chart Row */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 3, height: "100%", minHeight: 400, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Revenue vs Expenses (Last 6 Months)
            </Typography>
            <Divider sx={{ mb: 3 }} />
            {stats?.chartData && stats.chartData.length > 0 ? (
              <Box sx={{ width: "100%", height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip formatter={(value) => `₹${value}`} />
                    <Legend />
                    <Bar dataKey="revenue" fill="#6366f1" name="Revenue" radius={[4, 4, 0, 0]} />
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
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3, height: "100%", borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Operation Metrics
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: "flex", flexDirection: "column", gap: 3.5, mt: 3 }}>
              {/* Complaints Widget */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: "error.main", width: 44, height: 44 }}>
                  <ComplaintIcon />
                </Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {stats?.complaints?.active || 0} Active Complaints
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Requires immediate staff assignment
                  </Typography>
                </Box>
              </Box>

              {/* Visitors Widget */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: "primary.main", width: 44, height: 44 }}>
                  <VisitorIcon />
                </Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {stats?.visitors?.today || 0} Visitors Today
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Registered gate entries today
                  </Typography>
                </Box>
              </Box>

              {/* Registration Requests */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: "success.main", width: 44, height: 44 }}>
                  <PeopleIcon />
                </Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {stats?.tenants?.pendingApprovals || 0} Pending Join Requests
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Awaiting room and bed allocation
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </DashboardLayout>
  );
}
