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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
  Snackbar,
  IconButton,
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
  Add as AddIcon,
  Delete as DeleteIcon,
  Mail as MailIcon,
  Settings as SettingsIcon,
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
  const [pgAccounts, setPgAccounts] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  // Snackbar toasts
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });

  // Create PG account dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createTab, setCreateTab] = useState(0);
  const [createForm, setCreateForm] = useState({
    ownerName: "",
    ownerEmail: "",
    ownerPassword: "",
    ownerPhone: "",
    maxPGs: 2,
    maxTenants: 100,
    pgName: "",
    pgAddress: "",
    pgPhone: "",
    pgDescription: "",
    foodCharges: 0,
    electricityRate: 0,
    waterRate: 0,
    maintenanceRate: 0,
    depositAmount: 0,
    smtpHost: "",
    smtpPort: "587",
    smtpUser: "",
    smtpPass: "",
    smtpFrom: "",
  });

  // Edit PG account dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editTab, setEditTab] = useState(0);
  const [editForm, setEditForm] = useState({
    ownerId: "",
    ownerName: "",
    ownerEmail: "",
    ownerPassword: "",
    ownerPhone: "",
    maxPGs: 2,
    maxTenants: 100,
    pgId: "",
    pgName: "",
    pgAddress: "",
    pgPhone: "",
    pgDescription: "",
    foodCharges: 0,
    electricityRate: 0,
    waterRate: 0,
    maintenanceRate: 0,
    depositAmount: 0,
    smtpHost: "",
    smtpPort: "587",
    smtpUser: "",
    smtpPass: "",
    smtpFrom: "",
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isSuperAdmin) {
        const [dashRes, accountsRes] = await Promise.all([
          api.get("/admin/dashboard"),
          api.get("/admin/pg-accounts"),
        ]);
        setAdminStats(dashRes.data);
        setPgAccounts(accountsRes.data);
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

  useEffect(() => {
    fetchDashboardData();
  }, [activePg?.id, isSuperAdmin]);

  const handleOpenCreate = () => {
    setCreateForm({
      ownerName: "",
      ownerEmail: "",
      ownerPassword: "",
      ownerPhone: "",
      maxPGs: 2,
      maxTenants: 100,
      pgName: "",
      pgAddress: "",
      pgPhone: "",
      pgDescription: "",
      foodCharges: 0,
      electricityRate: 0,
      waterRate: 0,
      maintenanceRate: 0,
      depositAmount: 0,
      smtpHost: "",
      smtpPort: "587",
      smtpUser: "",
      smtpPass: "",
      smtpFrom: "",
    });
    setCreateTab(0);
    setCreateOpen(true);
  };

  const handleOpenEdit = (pg: any) => {
    const account = pgAccounts.find((acc) => acc.pgs.some((p: any) => p.id === pg.id));
    if (!account) return;
    const pgDetails = account.pgs.find((p: any) => p.id === pg.id);

    setEditForm({
      ownerId: account.id,
      ownerName: account.name,
      ownerEmail: account.email,
      ownerPhone: account.phone || "",
      ownerPassword: "",
      maxPGs: account.subscription?.maxPGs || 2,
      maxTenants: account.subscription?.maxTenants || 100,
      pgId: pgDetails.id,
      pgName: pgDetails.name,
      pgAddress: pgDetails.address,
      pgPhone: pgDetails.phone,
      pgDescription: pgDetails.description || "",
      foodCharges: pgDetails.foodCharges || 0,
      electricityRate: pgDetails.electricityRate || 0,
      waterRate: pgDetails.waterRate || 0,
      maintenanceRate: pgDetails.maintenanceRate || 0,
      depositAmount: pgDetails.depositAmount || 0,
      smtpHost: pgDetails.smtp?.host || "",
      smtpPort: pgDetails.smtp?.port || "587",
      smtpUser: pgDetails.smtp?.user || "",
      smtpPass: pgDetails.smtp?.pass || "",
      smtpFrom: pgDetails.smtp?.from || "",
    });
    setEditTab(0);
    setEditOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateSubmitting(true);
    try {
      const payload = {
        ...createForm,
        maxPGs: Number(createForm.maxPGs),
        maxTenants: Number(createForm.maxTenants),
        foodCharges: Number(createForm.foodCharges),
        electricityRate: Number(createForm.electricityRate),
        waterRate: Number(createForm.waterRate),
        maintenanceRate: Number(createForm.maintenanceRate),
        depositAmount: Number(createForm.depositAmount),
      };
      await api.post("/admin/pg-accounts", payload);
      setCreateOpen(false);
      setSnackbar({
        open: true,
        message: "PG Owner and Property registered successfully!",
        severity: "success",
      });
      fetchDashboardData();
    } catch (err: any) {
      console.error(err);
      setSnackbar({
        open: true,
        message: err.response?.data?.error || "Failed to register PG Account.",
        severity: "error",
      });
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditSubmitting(true);
    try {
      const payload = {
        ...editForm,
        maxPGs: Number(editForm.maxPGs),
        maxTenants: Number(editForm.maxTenants),
        foodCharges: Number(editForm.foodCharges),
        electricityRate: Number(editForm.electricityRate),
        waterRate: Number(editForm.waterRate),
        maintenanceRate: Number(editForm.maintenanceRate),
        depositAmount: Number(editForm.depositAmount),
      };
      await api.put(`/admin/pg-accounts/${editForm.ownerId}`, payload);
      setEditOpen(false);
      setSnackbar({
        open: true,
        message: "PG Owner & Property updated successfully!",
        severity: "success",
      });
      fetchDashboardData();
    } catch (err: any) {
      console.error(err);
      setSnackbar({
        open: true,
        message: err.response?.data?.error || "Failed to update PG Account.",
        severity: "error",
      });
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteAccount = async (pg: any) => {
    const account = pgAccounts.find((acc) => acc.pgs.some((p: any) => p.id === pg.id));
    if (!account) return;

    if (!window.confirm(`Are you sure you want to delete owner "${account.name}" and all their properties? This will wipe out all rooms, tenants, staff, and payments. This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/admin/pg-accounts/${account.id}`);
      setSnackbar({
        open: true,
        message: "PG Owner and properties deleted successfully.",
        severity: "success",
      });
      fetchDashboardData();
    } catch (err: any) {
      console.error(err);
      setSnackbar({
        open: true,
        message: err.response?.data?.error || "Failed to delete PG Owner.",
        severity: "error",
      });
    }
  };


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
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Master Property Directory
            </Typography>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={handleOpenCreate}
              sx={{ borderRadius: 2 }}
            >
              Create PG Account
            </Button>
          </Box>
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
                  <TableCell align="center">Actions</TableCell>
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
                        <TableCell align="center">
                          <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => handleOpenEdit(pg)}
                              sx={{ borderRadius: 1.5 }}
                            >
                              Manage
                            </Button>
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => handleDeleteAccount(pg)}
                              sx={{
                                border: "1px solid",
                                borderColor: "error.light",
                                borderRadius: 1.5,
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                      No properties registered in the platform yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Create PG Account Dialog */}
        <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Create New PG Account & Owner</DialogTitle>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={createTab} onChange={(e, val) => setCreateTab(val)} aria-label="create account tabs" variant="fullWidth">
              <Tab label="1. Owner Credentials" />
              <Tab label="2. Subscription Limits" />
              <Tab label="3. PG Property Details" />
              <Tab label="4. SMTP Mail Config" />
            </Tabs>
          </Box>
          <form onSubmit={handleCreateSubmit}>
            <DialogContent sx={{ minHeight: 350, py: 3 }}>
              {createTab === 0 && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                      Create login credentials for the new property owner.
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      label="Owner Full Name"
                      placeholder="e.g. John Doe"
                      value={createForm.ownerName}
                      onChange={(e) => setCreateForm({ ...createForm, ownerName: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      type="email"
                      label="Login Email Address"
                      placeholder="e.g. owner@stayhub.com"
                      value={createForm.ownerEmail}
                      onChange={(e) => setCreateForm({ ...createForm, ownerEmail: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      type="password"
                      label="Login Password"
                      value={createForm.ownerPassword}
                      onChange={(e) => setCreateForm({ ...createForm, ownerPassword: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Owner Phone Number (Optional)"
                      placeholder="e.g. 9876543210"
                      value={createForm.ownerPhone}
                      onChange={(e) => setCreateForm({ ...createForm, ownerPhone: e.target.value })}
                    />
                  </Grid>
                </Grid>
              )}

              {createTab === 1 && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                      Set the maximum properties and active tenant limits for this owner.
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      type="number"
                      label="Max PGs Allowed"
                      helperText="Default is 2 properties"
                      value={createForm.maxPGs}
                      onChange={(e) => setCreateForm({ ...createForm, maxPGs: Number(e.target.value) })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      type="number"
                      label="Max Tenants Allowed"
                      helperText="Default limit for billing scale"
                      value={createForm.maxTenants}
                      onChange={(e) => setCreateForm({ ...createForm, maxTenants: Number(e.target.value) })}
                    />
                  </Grid>
                </Grid>
              )}

              {createTab === 2 && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                      Configure the initial PG property assigned to this owner.
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      label="PG Property Name"
                      placeholder="e.g. StayHub Luxury PG"
                      value={createForm.pgName}
                      onChange={(e) => setCreateForm({ ...createForm, pgName: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      label="PG Contact Phone"
                      placeholder="e.g. 9988776655"
                      value={createForm.pgPhone}
                      onChange={(e) => setCreateForm({ ...createForm, pgPhone: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      required
                      fullWidth
                      label="PG Property Address"
                      placeholder="Full geographical address"
                      value={createForm.pgAddress}
                      onChange={(e) => setCreateForm({ ...createForm, pgAddress: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      label="PG Description (Optional)"
                      placeholder="Describe amenities, rules, etc."
                      value={createForm.pgDescription}
                      onChange={(e) => setCreateForm({ ...createForm, pgDescription: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Base Food Charges (Monthly)"
                      value={createForm.foodCharges}
                      onChange={(e) => setCreateForm({ ...createForm, foodCharges: Number(e.target.value) })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Electricity Rate (per Unit)"
                      value={createForm.electricityRate}
                      onChange={(e) => setCreateForm({ ...createForm, electricityRate: Number(e.target.value) })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Base Water Rate (Monthly)"
                      value={createForm.waterRate}
                      onChange={(e) => setCreateForm({ ...createForm, waterRate: Number(e.target.value) })}
                    />
                  </Grid>
                </Grid>
              )}

              {createTab === 3 && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                      Configure custom SMTP email settings. The owner will use this server to dispatch rent remind alerts to tenants.
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 8 }}>
                    <TextField
                      fullWidth
                      label="SMTP Server Host"
                      placeholder="e.g. smtp.mailtrap.io"
                      value={createForm.smtpHost}
                      onChange={(e) => setCreateForm({ ...createForm, smtpHost: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      label="SMTP Server Port"
                      placeholder="587"
                      value={createForm.smtpPort}
                      onChange={(e) => setCreateForm({ ...createForm, smtpPort: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="SMTP Login User"
                      placeholder="username"
                      value={createForm.smtpUser}
                      onChange={(e) => setCreateForm({ ...createForm, smtpUser: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="password"
                      label="SMTP Password"
                      placeholder="password"
                      value={createForm.smtpPass}
                      onChange={(e) => setCreateForm({ ...createForm, smtpPass: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="SMTP Sender Address (From Email)"
                      placeholder="e.g. notifications@yourdomain.com"
                      value={createForm.smtpFrom}
                      onChange={(e) => setCreateForm({ ...createForm, smtpFrom: e.target.value })}
                    />
                  </Grid>
                </Grid>
              )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3 }}>
              <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
              {createTab > 0 && (
                <Button onClick={() => setCreateTab(createTab - 1)}>Back</Button>
              )}
              {createTab < 3 ? (
                <Button variant="outlined" onClick={() => setCreateTab(createTab + 1)}>Next</Button>
              ) : (
                <Button type="submit" variant="contained" disabled={createSubmitting}>
                  {createSubmitting ? "Creating..." : "Create Account"}
                </Button>
              )}
            </DialogActions>
          </form>
        </Dialog>

        {/* Edit PG Account Dialog */}
        <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Manage PG Account & Property</DialogTitle>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={editTab} onChange={(e, val) => setEditTab(val)} aria-label="edit account tabs" variant="fullWidth">
              <Tab label="1. Owner Profile" />
              <Tab label="2. Subscription Limits" />
              <Tab label="3. PG Property Details" />
              <Tab label="4. SMTP Config" />
            </Tabs>
          </Box>
          <form onSubmit={handleEditSubmit}>
            <DialogContent sx={{ minHeight: 350, py: 3 }}>
              {editTab === 0 && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                      Modify owner login details.
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      label="Owner Full Name"
                      value={editForm.ownerName}
                      onChange={(e) => setEditForm({ ...editForm, ownerName: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      type="email"
                      label="Login Email Address"
                      value={editForm.ownerEmail}
                      onChange={(e) => setEditForm({ ...editForm, ownerEmail: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="password"
                      label="New Login Password (Leave blank to keep current)"
                      value={editForm.ownerPassword}
                      onChange={(e) => setEditForm({ ...editForm, ownerPassword: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Owner Phone Number"
                      value={editForm.ownerPhone}
                      onChange={(e) => setEditForm({ ...editForm, ownerPhone: e.target.value })}
                    />
                  </Grid>
                </Grid>
              )}

              {editTab === 1 && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                      Update subscription capabilities for this PG owner.
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      type="number"
                      label="Max PGs Allowed"
                      value={editForm.maxPGs}
                      onChange={(e) => setEditForm({ ...editForm, maxPGs: Number(e.target.value) })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      type="number"
                      label="Max Tenants Allowed"
                      value={editForm.maxTenants}
                      onChange={(e) => setEditForm({ ...editForm, maxTenants: Number(e.target.value) })}
                    />
                  </Grid>
                </Grid>
              )}

              {editTab === 2 && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                      Configure the specific PG property details.
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      label="PG Property Name"
                      value={editForm.pgName}
                      onChange={(e) => setEditForm({ ...editForm, pgName: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      required
                      fullWidth
                      label="PG Contact Phone"
                      value={editForm.pgPhone}
                      onChange={(e) => setEditForm({ ...editForm, pgPhone: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      required
                      fullWidth
                      label="PG Property Address"
                      value={editForm.pgAddress}
                      onChange={(e) => setEditForm({ ...editForm, pgAddress: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      label="PG Description (Optional)"
                      value={editForm.pgDescription}
                      onChange={(e) => setEditForm({ ...editForm, pgDescription: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Base Food Charges (Monthly)"
                      value={editForm.foodCharges}
                      onChange={(e) => setEditForm({ ...editForm, foodCharges: Number(e.target.value) })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Electricity Rate (per Unit)"
                      value={editForm.electricityRate}
                      onChange={(e) => setEditForm({ ...editForm, electricityRate: Number(e.target.value) })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Base Water Rate (Monthly)"
                      value={editForm.waterRate}
                      onChange={(e) => setEditForm({ ...editForm, waterRate: Number(e.target.value) })}
                    />
                  </Grid>
                </Grid>
              )}

              {editTab === 3 && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                      Configure SMTP settings for this property to send invoices/emails.
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 8 }}>
                    <TextField
                      fullWidth
                      label="SMTP Server Host"
                      value={editForm.smtpHost}
                      onChange={(e) => setEditForm({ ...editForm, smtpHost: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      label="SMTP Server Port"
                      value={editForm.smtpPort}
                      onChange={(e) => setEditForm({ ...editForm, smtpPort: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="SMTP Login User"
                      value={editForm.smtpUser}
                      onChange={(e) => setEditForm({ ...editForm, smtpUser: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="password"
                      label="SMTP Password"
                      placeholder="SMTP account password (encrypted)"
                      value={editForm.smtpPass}
                      onChange={(e) => setEditForm({ ...editForm, smtpPass: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="SMTP Sender Address (From Email)"
                      value={editForm.smtpFrom}
                      onChange={(e) => setEditForm({ ...editForm, smtpFrom: e.target.value })}
                    />
                  </Grid>
                </Grid>
              )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3 }}>
              <Button onClick={() => setEditOpen(false)}>Cancel</Button>
              {editTab > 0 && (
                <Button onClick={() => setEditTab(editTab - 1)}>Back</Button>
              )}
              {editTab < 3 ? (
                <Button variant="outlined" onClick={() => setEditTab(editTab + 1)}>Next</Button>
              ) : (
                <Button type="submit" variant="contained" disabled={editSubmitting}>
                  {editSubmitting ? "Saving..." : "Save Changes"}
                </Button>
              )}
            </DialogActions>
          </form>
        </Dialog>

        {/* Toast alert Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: "100%", borderRadius: 2 }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>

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
