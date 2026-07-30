"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Tooltip,
  Paper,
  InputAdornment,
  Avatar,
  Badge,
} from "@mui/material";
import {
  Restaurant as RestaurantIcon,
  CleaningServices as CleaningServicesIcon,
  LocalPolice as SecurityIcon,
  ElectricalServices as ElectricianIcon,
  SupervisorAccount as ManagerIcon,
  Build as MaintenanceIcon,
  Plumbing as PlumbingIcon,
  Wifi as WifiIcon,
  WaterDrop as WaterIcon,
  Engineering as OtherIcon,
  Phone as PhoneIcon,
  WhatsApp as WhatsAppIcon,
  Payments as SalaryIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  CalendarToday as CalendarIcon,
  LocationOn as MapPinIcon,
  ContactMail as AadhaarIcon,
} from "@mui/icons-material";

const ROLE_LABELS: Record<string, string> = {
  COOK: "Cook",
  CLEANER: "Cleaner / Housekeeping",
  WATCHMAN: "Watchman / Security",
  ELECTRICIAN: "Electrician",
  MANAGER: "PG Manager",
  MAINTENANCE: "Maintenance Caretaker",
  PLUMBER: "Plumber",
  WIFI: "WiFi Provider",
  WATER: "Water Supplier",
  OTHER: "Other Staff / Vendor",
};

const SHIFTS = ["Day", "Night", "Custom", "None"];

export default function StaffPage() {
  const { activePg, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [filteredStaff, setFilteredStaff] = useState<any[]>([]);
  
  // Feedback Messages
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [shiftFilter, setShiftFilter] = useState("ALL");

  // Modals state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [payingStaff, setPayingStaff] = useState<any | null>(null);

  // Form states
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formRole, setFormRole] = useState("OTHER");
  const [formSalary, setFormSalary] = useState<number>(0);
  const [formShift, setFormShift] = useState("Day");
  const [formJoiningDate, setFormJoiningDate] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formAadhaarNum, setFormAadhaarNum] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Pay Salary Form state
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payDate, setPayDate] = useState("");
  const [payDescription, setPayDescription] = useState("");
  const [paySubmitting, setPaySubmitting] = useState(false);

  const fetchStaff = async () => {
    if (!activePg?.id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/pg/${activePg.id}/staff`);
      setStaffList(res.data || []);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 403 && activePg.id === "all") {
        setError("Please select a specific property to manage and view staff records.");
      } else {
        setError("Failed to fetch property staff list.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [activePg?.id]);

  // Apply filters and search clientside
  useEffect(() => {
    let result = [...staffList];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.phone.includes(q) ||
          (s.address && s.address.toLowerCase().includes(q))
      );
    }

    if (roleFilter !== "ALL") {
      result = result.filter((s) => s.role === roleFilter);
    }

    if (shiftFilter !== "ALL") {
      result = result.filter((s) => s.shift === shiftFilter);
    }

    setFilteredStaff(result);
  }, [staffList, searchQuery, roleFilter, shiftFilter]);

  // Dialog Controls
  const handleOpenAdd = () => {
    setEditingStaff(null);
    setFormName("");
    setFormPhone("");
    setFormRole("OTHER");
    setFormSalary(0);
    setFormShift("Day");
    setFormJoiningDate(new Date().toISOString().split("T")[0]);
    setFormAddress("");
    setFormAadhaarNum("");
    setDialogOpen(true);
  };

  const handleOpenEdit = (staff: any) => {
    setEditingStaff(staff);
    setFormName(staff.name);
    setFormPhone(staff.phone);
    setFormRole(staff.role);
    setFormSalary(Number(staff.salary));
    setFormShift(staff.shift || "Day");
    setFormJoiningDate(staff.joiningDate ? staff.joiningDate.split("T")[0] : "");
    setFormAddress(staff.address || "");
    setFormAadhaarNum(staff.aadhaarNum || "");
    setDialogOpen(true);
  };

  const handleOpenPay = (staff: any) => {
    setPayingStaff(staff);
    setPayAmount(Number(staff.salary));
    setPayDate(new Date().toISOString().split("T")[0]);
    const currentMonthYear = new Date().toLocaleString("default", { month: "long", year: "numeric" });
    setPayDescription(`Salary payment for ${currentMonthYear}`);
    setPayDialogOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id || activePg.id === "all") return;
    
    setFormSubmitting(true);
    setError(null);
    setSuccess(null);

    const payload = {
      name: formName,
      phone: formPhone,
      role: formRole,
      salary: Number(formSalary),
      shift: formShift,
      joiningDate: formJoiningDate || null,
      address: formAddress || null,
      aadhaarNum: formAadhaarNum || null,
      documents: editingStaff?.documents || [],
    };

    try {
      if (editingStaff) {
        await api.put(`/pg/${activePg.id}/staff/${editingStaff.id}`, payload);
        setSuccess(`Staff details for ${formName} updated successfully.`);
      } else {
        await api.post(`/pg/${activePg.id}/staff`, payload);
        setSuccess(`Staff member ${formName} registered successfully.`);
      }
      setDialogOpen(false);
      fetchStaff();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to save staff record.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteStaff = async (staff: any) => {
    if (!activePg?.id) return;
    if (!window.confirm(`Are you sure you want to remove staff member "${staff.name}"?`)) return;

    setError(null);
    setSuccess(null);
    try {
      await api.delete(`/pg/${activePg.id}/staff/${staff.id}`);
      setSuccess("Staff member removed successfully.");
      fetchStaff();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to delete staff member.");
    }
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id || !payingStaff) return;

    setPaySubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await api.post(`/pg/${activePg.id}/staff/${payingStaff.id}/pay`, {
        amount: Number(payAmount),
        date: payDate || null,
        description: payDescription,
      });
      setSuccess(`Salary payment of Rs. ${payAmount} logged successfully as an expense.`);
      setPayDialogOpen(false);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to record salary payment expense.");
    } finally {
      setPaySubmitting(false);
    }
  };

  // Icon Resolver
  const getRoleIcon = (role: string) => {
    switch (role) {
      case "COOK":
        return <RestaurantIcon sx={{ color: "#f59e0b" }} />;
      case "CLEANER":
        return <CleaningServicesIcon sx={{ color: "#38bdf8" }} />;
      case "WATCHMAN":
        return <SecurityIcon sx={{ color: "#10b981" }} />;
      case "ELECTRICIAN":
        return <ElectricianIcon sx={{ color: "#ef4444" }} />;
      case "MANAGER":
        return <ManagerIcon sx={{ color: "#8b5cf6" }} />;
      case "MAINTENANCE":
        return <MaintenanceIcon sx={{ color: "#64748b" }} />;
      case "PLUMBER":
        return <PlumbingIcon sx={{ color: "#06b6d4" }} />;
      case "WIFI":
        return <WifiIcon sx={{ color: "#ec4899" }} />;
      case "WATER":
        return <WaterIcon sx={{ color: "#3b82f6" }} />;
      default:
        return <OtherIcon sx={{ color: "#a855f7" }} />;
    }
  };

  // Calculations
  const totalSalaries = staffList.reduce((sum, s) => sum + Number(s.salary), 0);
  const totalStaffCount = staffList.length;

  if (activePg?.id === "all") {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            Staff management is specific to properties. Please select a specific PG property from the top dropdown.
          </Alert>
        </Box>
      </DashboardLayout>
    );
  }

  const isFeatureAllowed = user?.role === "SUPER_ADMIN" || (activePg && activePg.allowedFeatures?.includes("STAFF_MANAGEMENT"));

  if (!isFeatureAllowed) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
          <Paper sx={{ p: 5, borderRadius: 4, textAlign: "center", maxWidth: 500, boxShadow: "0 10px 30px rgba(0,0,0,0.05)", border: "1px solid", borderColor: "divider" }}>
            <OtherIcon sx={{ fontSize: 64, color: "text.disabled", mb: 2 }} />
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>Staff Management Disabled</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
              The Staff Management feature has been disabled for this PG property by the system administrator. Please contact support or your account administrator to activate it.
            </Typography>
          </Paper>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* HEADER SECTION */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" }, gap: 2, mb: 4 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            Staff & Workforce Directory
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Manage caretaker contacts, track wifi/electrician services, register payments, and trigger quick communications.
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button variant="outlined" onClick={fetchStaff} size="small">
            Refresh
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
            size="small"
          >
            Add Staff Member
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* STATS OVERVIEW CARDS */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ 
            background: (theme) => theme.palette.mode === "dark"
              ? "linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.8) 100%)"
              : "linear-gradient(135deg, rgba(241, 245, 249, 0.8) 0%, rgba(226, 232, 240, 0.8) 100%)", 
            border: "1px solid", 
            borderColor: "divider", 
            borderRadius: 3 
          }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase" }}>
                Active Workforce
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 900, mt: 1, color: "success.main" }}>
                {totalStaffCount} <Typography component="span" variant="body2" color="text.secondary">people</Typography>
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ 
            background: (theme) => theme.palette.mode === "dark"
              ? "linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.8) 100%)"
              : "linear-gradient(135deg, rgba(241, 245, 249, 0.8) 0%, rgba(226, 232, 240, 0.8) 100%)", 
            border: "1px solid", 
            borderColor: "divider", 
            borderRadius: 3 
          }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase" }}>
                Monthly Payroll Commitment
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 900, mt: 1, color: "primary.main" }}>
                Rs. {totalSalaries.toLocaleString()}{" "}
                <Typography component="span" variant="body2" color="text.secondary">/month</Typography>
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 4 }}>
          <Card sx={{ 
            background: (theme) => theme.palette.mode === "dark"
              ? "linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.8) 100%)"
              : "linear-gradient(135deg, rgba(241, 245, 249, 0.8) 0%, rgba(226, 232, 240, 0.8) 100%)", 
            border: "1px solid", 
            borderColor: "divider", 
            borderRadius: 3 
          }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase" }}>
                Staff Roles Configured
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1 }}>
                {Array.from(new Set(staffList.map((s) => s.role))).map((role) => (
                  <Chip
                    key={role}
                    label={ROLE_LABELS[role] || role}
                    size="small"
                    sx={{ bgcolor: "action.hover", color: "text.secondary", fontSize: 10, fontWeight: 700 }}
                  />
                ))}
                {staffList.length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    No workforce members registered yet.
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* FILTER BAR PANEL */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 4,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 2,
        }}
      >
        <TextField
          placeholder="Search staff by name, phone or address..."
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 260 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            },
          }}
        />

        <TextField
          select
          label="Role"
          size="small"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="ALL">All Roles</MenuItem>
          {Object.entries(ROLE_LABELS).map(([val, name]) => (
            <MenuItem key={val} value={val}>
              {name}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Shift"
          size="small"
          value={shiftFilter}
          onChange={(e) => setShiftFilter(e.target.value)}
          sx={{ minWidth: 120 }}
        >
          <MenuItem value="ALL">All Shifts</MenuItem>
          {SHIFTS.map((shift) => (
            <MenuItem key={shift} value={shift}>
              {shift}
            </MenuItem>
          ))}
        </TextField>
      </Paper>

      {/* STAFF DIRECTORY GRID */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress color="success" />
        </Box>
      ) : filteredStaff.length === 0 ? (
        <Paper
          sx={{
            p: 6,
            textAlign: "center",
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 3,
          }}
        >
          <Typography color="text.secondary" sx={{ fontWeight: 600, mb: 1 }}>
            No staff members found matching parameters.
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Clear your filters or click the "Add Staff Member" button to expand your workforce.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredStaff.map((staff) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={staff.id}>
              <Card
                sx={{
                  bgcolor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 4,
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    borderColor: "primary.main",
                    boxShadow: (theme) => theme.palette.mode === "dark" 
                      ? "0 12px 20px -10px rgba(99, 102, 241, 0.3)" 
                      : "0 12px 20px -10px rgba(99, 102, 241, 0.15)",
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  {/* Card Title Header */}
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                    <Avatar sx={{ bgcolor: "action.hover", width: 48, height: 48 }}>
                      {getRoleIcon(staff.role)}
                    </Avatar>
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography variant="subtitle1" noWrap sx={{ fontWeight: 800 }}>
                        {staff.name}
                      </Typography>
                      <Chip
                        label={ROLE_LABELS[staff.role] || staff.role}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: 10,
                          fontWeight: 800,
                          bgcolor: (theme) => theme.palette.mode === "dark" 
                            ? "rgba(16, 185, 129, 0.15)" 
                            : "rgba(16, 185, 129, 0.08)",
                          color: "success.main",
                          mt: 0.5,
                        }}
                      />
                    </Box>
                    <Box>
                      <Tooltip title="Edit Profile">
                        <IconButton size="small" onClick={() => handleOpenEdit(staff)} sx={{ color: "text.secondary" }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  {/* Body Info */}
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2, mb: 3 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <SalaryIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Rs. {Number(staff.salary).toLocaleString()}{" "}
                        <Typography component="span" variant="caption" color="text.secondary">
                          / salary
                        </Typography>
                      </Typography>
                    </Box>

                    {staff.shift && staff.shift !== "None" && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <CalendarIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                        <Typography component="div" variant="body2" sx={{ color: "text.primary", display: "inline-flex", alignItems: "center", gap: 0.5 }}>
                          Shift:{" "}
                          <Chip
                            label={staff.shift}
                            size="small"
                            sx={{ height: 18, fontSize: 9, fontWeight: 700, bgcolor: "action.selected", color: "text.primary" }}
                          />
                        </Typography>
                      </Box>
                    )}

                    {staff.joiningDate && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <CalendarIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                        <Typography variant="caption" sx={{ color: "text.secondary" }}>
                          Joined: {new Date(staff.joiningDate).toLocaleDateString()}
                        </Typography>
                      </Box>
                    )}

                    {staff.address && (
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <MapPinIcon sx={{ fontSize: 18, color: "text.secondary", mt: 0.2 }} />
                        <Typography variant="caption" sx={{ color: "text.secondary", lineHeight: 1.3 }}>
                          {staff.address}
                        </Typography>
                      </Box>
                    )}

                    {staff.aadhaarNum && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <AadhaarIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                        <Typography variant="caption" sx={{ color: "text.secondary", fontFamily: "monospace" }}>
                          UIDAI: {staff.aadhaarNum}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {/* Actions Footer Bar */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      pt: 2,
                      borderTop: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    {/* Communication */}
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Tooltip title="Direct Voice Call">
                        <IconButton
                          component="a"
                          href={`tel:${staff.phone}`}
                          size="small"
                          sx={{
                            color: "info.main",
                            bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(59, 130, 246, 0.15)" : "rgba(59, 130, 246, 0.08)",
                            "&:hover": { bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(59, 130, 246, 0.25)" : "rgba(59, 130, 246, 0.15)" },
                          }}
                        >
                          <PhoneIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Send WhatsApp Message">
                        <IconButton
                          component="a"
                          href={`https://wa.me/${staff.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                            `Hello ${staff.name}, regarding your PG duties:`
                          )}`}
                          target="_blank"
                          size="small"
                          sx={{
                            color: "success.main",
                            bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(16, 185, 129, 0.15)" : "rgba(16, 185, 129, 0.08)",
                            "&:hover": { bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(16, 185, 129, 0.25)" : "rgba(16, 185, 129, 0.15)" },
                          }}
                        >
                          <WhatsAppIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>

                    {/* Functions */}
                    <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                      <Button
                        variant="outlined"
                        color="success"
                        size="small"
                        startIcon={<SalaryIcon sx={{ fontSize: 12 }} />}
                        onClick={() => handleOpenPay(staff)}
                        sx={{ fontSize: 10, py: 0.5, textTransform: "none", fontWeight: 700 }}
                      >
                        Pay Salary
                      </Button>

                      <IconButton size="small" color="error" onClick={() => handleDeleteStaff(staff)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* ADD / EDIT STAFF DIALOG */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingStaff ? "Edit Staff Profile" : "Register Staff Member"}
        </DialogTitle>
        <form onSubmit={handleFormSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Full Name *"
                  fullWidth
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Phone Number *"
                  fullWidth
                  required
                  placeholder="e.g. +919876543210"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Role Category *"
                  fullWidth
                  required
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                >
                  {Object.entries(ROLE_LABELS).map(([val, label]) => (
                    <MenuItem key={val} value={val}>
                      {label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Monthly Salary / Vendor Fee *"
                  fullWidth
                  required
                  type="number"
                  value={formSalary}
                  onChange={(e) => setFormSalary(Number(e.target.value))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Shift Assignment"
                  fullWidth
                  value={formShift}
                  onChange={(e) => setFormShift(e.target.value)}
                >
                  {SHIFTS.map((shift) => (
                    <MenuItem key={shift} value={shift}>
                      {shift}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Joining Date"
                  type="date"
                  fullWidth
                  value={formJoiningDate}
                  onChange={(e) => setFormJoiningDate(e.target.value)}
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Aadhaar / National ID Card Number"
                  fullWidth
                  placeholder="12-digit Aadhaar Number"
                  value={formAadhaarNum}
                  onChange={(e) => setFormAadhaarNum(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Permanent Address"
                  fullWidth
                  multiline
                  rows={2}
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={formSubmitting} color="success">
              {formSubmitting ? <CircularProgress size={24} /> : editingStaff ? "Save Profile" : "Register Staff"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* RECORD SALARY PAYMENT / EXPENSE DIALOG */}
      <Dialog open={payDialogOpen} onClose={() => setPayDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          Record Salary Expense
        </DialogTitle>
        <form onSubmit={handlePaySubmit}>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Logging salary payment for <strong>{payingStaff?.name}</strong>. This registers directly as a property expense under the <strong>"StaffSalary"</strong> category.
            </Typography>

            <TextField
              label="Payment Amount *"
              fullWidth
              required
              type="number"
              value={payAmount}
              onChange={(e) => setPayAmount(Number(e.target.value))}
              sx={{ mb: 2 }}
            />

            <TextField
              label="Transaction Date *"
              type="date"
              fullWidth
              required
              value={payDate}
              onChange={(e) => setPayDate(e.target.value)}
              sx={{ mb: 2 }}
              slotProps={{
                inputLabel: { shrink: true },
              }}
            />

            <TextField
              label="Expense Description *"
              fullWidth
              required
              multiline
              rows={2}
              value={payDescription}
              onChange={(e) => setPayDescription(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setPayDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" color="success" disabled={paySubmitting}>
              {paySubmitting ? <CircularProgress size={24} /> : "Log Salary Expense"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
