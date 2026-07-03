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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  ListItem,
  List,
  ListItemText,
} from "@mui/material";
import {
  People as PeopleIcon,
  Bed as BedIcon,
  MonetizationOn as IncomeIcon,
  LocalAtm as ExpenseIcon,
  ReportProblem as ComplaintIcon,
  Business as PropertyIcon,
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as OwnerIcon,
  Engineering as StaffIcon,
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

const TenantIcon = VisitorIcon;

export default function DashboardPage() {
  const { activePg, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [adminStats, setAdminStats] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        if (isSuperAdmin) {
          const response = await api.get("/admin/dashboard");
          setAdminStats(response.data);
        } else {
          if (!activePg?.id) {
            setLoading(false);
            return;
          }
          const response = await api.get(`/pg/${activePg.id}/dashboard`);
          setStats(response.data);
        }
      } catch (err: unknown) {
        console.error("Fetch dashboard error:", err);
        setError("Failed to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [activePg?.id, isSuperAdmin]);

  // Loading state
  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ display: "flex", flex: 1, height: "60vh", alignItems: "center", justifyContent: "center" }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  // Super Admin view
  if (isSuperAdmin) {
    const summary = adminStats?.summary || {};
    const pgsList = adminStats?.pgsList || [];
    const chartData = adminStats?.chartData || [];
    const userBreakdown = summary?.userBreakdown || {};

    return (
      <DashboardLayout>
        {error && (
          <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Global Overview Title */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Executive System Overview
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Master administrative statistics and property details across the entire system.
          </Typography>
        </Box>

        {/* KPI Cards Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Card 1: Total PGs */}
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Properties (PGs)
                  </Typography>
                  <Avatar sx={{ bgcolor: "primary.light", width: 36, height: 36 }}>
                    <PropertyIcon fontSize="small" />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {summary.totalPGs || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Registered properties
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Card 2: Active Tenants */}
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Active Tenants
                  </Typography>
                  <Avatar sx={{ bgcolor: "success.light", width: 36, height: 36 }}>
                    <PeopleIcon fontSize="small" />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {summary.activeTenants || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Residents checked in
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Card 3: Bed Occupancy */}
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    System Occupancy
                  </Typography>
                  <Avatar sx={{ bgcolor: "info.light", width: 36, height: 36 }}>
                    <BedIcon fontSize="small" />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {summary.occupiedBeds || 0} / {summary.totalBeds || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {summary.occupancyRate || 0}% Occupancy rate
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Card 4: Global Revenue Collected */}
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.8 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Monthly Revenue
                  </Typography>
                  <Avatar sx={{ bgcolor: "success.light", width: 36, height: 36 }}>
                    <IncomeIcon fontSize="small" />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "success.main" }}>
                  ₹{(summary.rent?.collected || 0).toLocaleString()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Invoiced: ₹{(summary.rent?.totalInvoiced || 0).toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Card 5: Monthly Expenses */}
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.8 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    System Expenses
                  </Typography>
                  <Avatar sx={{ bgcolor: "warning.light", width: 36, height: 36 }}>
                    <ExpenseIcon fontSize="small" />
                  </Avatar>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "error.main" }}>
                  ₹{(summary.expenses?.monthly || 0).toLocaleString()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Operational outflow
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Global Charts and Analytics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Revenue Chart */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper sx={{ p: 3, height: "100%", minHeight: 400, borderRadius: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Global Revenue vs Expenses (Last 6 Months)
              </Typography>
              <Divider sx={{ mb: 3 }} />
              {chartData.length > 0 ? (
                <Box sx={{ width: "100%", height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
          </Grid>

          {/* System Breakdown */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 3, height: "100%", borderRadius: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                System Metrics & Roles
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <List sx={{ mt: 1 }}>
                <ListItem sx={{ px: 0, py: 1.5 }}>
                  <Avatar sx={{ bgcolor: "primary.main", mr: 2, width: 40, height: 40 }}>
                    <AdminIcon />
                  </Avatar>
                  <ListItemText 
                    primary="Super Admins" 
                    secondary="Platform administration" 
                  />
                  <Chip label={userBreakdown.SUPER_ADMIN || 0} size="small" color="primary" variant="outlined" />
                </ListItem>
                <Divider component="li" />
                
                <ListItem sx={{ px: 0, py: 1.5 }}>
                  <Avatar sx={{ bgcolor: "success.main", mr: 2, width: 40, height: 40 }}>
                    <OwnerIcon />
                  </Avatar>
                  <ListItemText 
                    primary="PG Owners" 
                    secondary="Landlords & hosts" 
                  />
                  <Chip label={userBreakdown.PG_OWNER || 0} size="small" color="success" variant="outlined" />
                </ListItem>
                <Divider component="li" />

                <ListItem sx={{ px: 0, py: 1.5 }}>
                  <Avatar sx={{ bgcolor: "info.main", mr: 2, width: 40, height: 40 }}>
                    <StaffIcon />
                  </Avatar>
                  <ListItemText 
                    primary="Managers & Staff" 
                    secondary="Operational handlers" 
                  />
                  <Chip label={(userBreakdown.MANAGER || 0) + (userBreakdown.STAFF || 0)} size="small" color="info" variant="outlined" />
                </ListItem>
                <Divider component="li" />

                <ListItem sx={{ px: 0, py: 1.5 }}>
                  <Avatar sx={{ bgcolor: "secondary.main", mr: 2, width: 40, height: 40 }}>
                    <TenantIcon />
                  </Avatar>
                  <ListItemText 
                    primary="Tenants" 
                    secondary="System active residents" 
                  />
                  <Chip label={userBreakdown.TENANT || 0} size="small" color="secondary" variant="outlined" />
                </ListItem>
                <Divider component="li" />

                <ListItem sx={{ px: 0, py: 1.5 }}>
                  <Avatar sx={{ bgcolor: "error.main", mr: 2, width: 40, height: 40 }}>
                    <ComplaintIcon />
                  </Avatar>
                  <ListItemText 
                    primary="Active Complaints" 
                    secondary="Open system-wide support issues" 
                  />
                  <Chip label={summary.complaints?.active || 0} size="small" color="error" />
                </ListItem>
              </List>
            </Paper>
          </Grid>
        </Grid>

        {/* Master Properties Table */}
        <Paper sx={{ p: 3, borderRadius: 3, width: "100%", overflow: "hidden" }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Master Property Directory
          </Typography>
          <Divider sx={{ mb: 3 }} />
          
          <TableContainer>
            <Table sx={{ minWidth: 800 }} aria-label="properties table">
              <TableHead>
                <TableRow>
                  <TableCell>Property Name</TableCell>
                  <TableCell>Address</TableCell>
                  <TableCell>Owner Details</TableCell>
                  <TableCell align="center">Rooms Count</TableCell>
                  <TableCell align="center">Beds Occupancy</TableCell>
                  <TableCell align="center">Active Tenants</TableCell>
                  <TableCell align="center">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pgsList.length > 0 ? (
                  pgsList.map((pg: any) => {
                    const occRate = pg.bedsCount > 0 ? Math.round((pg.occupiedBedsCount / pg.bedsCount) * 100) : 0;
                    return (
                      <TableRow key={pg.id} hover>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {pg.name}
                        </TableCell>
                        <TableCell sx={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {pg.address}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {pg.ownerName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            {pg.ownerEmail}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            {pg.ownerPhone}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">{pg.roomsCount}</TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {pg.occupiedBedsCount} / {pg.bedsCount}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {occRate}% Occupied
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Chip label={`${pg.activeTenantsCount} Tenants`} size="small" color="primary" variant="outlined" />
                        </TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={pg.bedsCount > 0 ? "OPERATIONAL" : "PENDING SETUP"} 
                            color={pg.bedsCount > 0 ? "success" : "warning"}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                      No properties registered in the platform yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </DashboardLayout>
    );
  }

  // Regular user (Landlord/Manager/Staff/Tenant) dashboard view
  if (!activePg?.id) {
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
                  <TenantIcon />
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
