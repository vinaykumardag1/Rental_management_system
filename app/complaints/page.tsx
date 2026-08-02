"use client";

import React, { useState, useEffect } from "react";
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
  Chip,
  Paper,
  Alert,
  Divider,
  Tabs,
  Tab,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Switch,
  FormControlLabel,
  Avatar,
} from "@mui/material";
import {
  Add as AddIcon,
  AssignmentInd as AssignIcon,
  TaskAlt as ResolveIcon,
  QrCode as QrCodeIcon,
  Category as CategoryIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon,
  Print as PrintIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Warning as HighPriorityIcon,
  CheckCircle as ClosedIcon,
  HourglassEmpty as InProgressIcon,
  MarkEmailUnread as NewIcon,
  Phone as PhoneIcon,
  WhatsApp as WhatsAppIcon,
  Build as TechnicianIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";
import Link from "next/link";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function EnterpriseComplaintsDashboard() {
  const { activePg } = useAuthStore();
  const [tabIndex, setTabIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({
    total: 0,
    new: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
    highPriority: 0,
    avgResolutionHours: 0,
  });

  // Filters
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Categories State
  const [categories, setCategories] = useState<any[]>([]);
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // QR Code State
  const [qrCodes, setQrCodes] = useState<any[]>([]);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [qrBuilding, setQrBuilding] = useState("");
  const [qrFloor, setQrFloor] = useState("");
  const [qrRoomNumber, setQrRoomNumber] = useState("");
  const [qrGenerating, setQrGenerating] = useState(false);
  const [selectedQrPrint, setSelectedQrPrint] = useState<any>(null);

  // Quick Action Dialogs
  const [selectedTicket, setSelectedTicket] = useState<any>(null);

  // Edit Complaint State
  const [editOpen, setEditOpen] = useState(false);
  const [editTicket, setEditTicket] = useState<any>(null);
  const [editRoomNumber, setEditRoomNumber] = useState("");
  const [editResidentName, setEditResidentName] = useState("");
  const [editMobileNumber, setEditMobileNumber] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editCategoryName, setEditCategoryName] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [editPreferredVisitTime, setEditPreferredVisitTime] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  const [statusOpen, setStatusOpen] = useState(false);
  const [newStatus, setNewStatus] = useState("IN_PROGRESS");
  const [statusNotes, setStatusNotes] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchComplaints = async () => {
    if (!activePg?.id) return;
    setLoading(true);
    setError(null);
    try {
      const pgId = activePg.id;
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.append("status", statusFilter);
      if (categoryFilter !== "ALL") params.append("category", categoryFilter);
      if (priorityFilter !== "ALL") params.append("priority", priorityFilter);
      if (searchQuery.trim()) params.append("search", searchQuery.trim());

      const res = await api.get(`/pg/${pgId}/complaints?${params.toString()}`);
      setComplaints(res.data.complaints || []);
      if (res.data.summary) {
        setSummary(res.data.summary);
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch complaints dataset.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/complaints/categories?includeDisabled=true");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchQrCodes = async () => {
    if (!activePg?.id) return;
    try {
      const res = await fetch(`/api/complaints/qr?propertyId=${activePg.id}`);
      if (res.ok) {
        const data = await res.json();
        setQrCodes(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStaff = async () => {
    if (!activePg?.id) return;
    try {
      const res = await fetch(`/api/pg/${activePg.id}/staff`);
      if (res.ok) {
        const data = await res.json();
        setStaffList(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchComplaints();
    fetchCategories();
    fetchQrCodes();
    fetchStaff();
  }, [activePg?.id, statusFilter, categoryFilter, priorityFilter]);

  // Handle Search
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchComplaints();
  };

  // Category Actions
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;

    try {
      if (editingCatId) {
        await api.patch(`/complaints/categories/${editingCatId}`, {
          name: catName,
          description: catDesc,
        });
        setSuccess("Category updated successfully.");
      } else {
        await api.post("/complaints/categories", {
          name: catName,
          description: catDesc,
        });
        setSuccess("New Category created successfully.");
      }
      setCatDialogOpen(false);
      setCatName("");
      setCatDesc("");
      setEditingCatId(null);
      fetchCategories();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to save category.");
    }
  };

  const handleToggleCatActive = async (cat: any) => {
    try {
      await api.patch(`/complaints/categories/${cat.id}`, {
        isActive: !cat.isActive,
      });
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      await api.delete(`/complaints/categories/${catId}`);
      fetchCategories();
      setSuccess("Category deleted.");
    } catch (err) {
      console.error(err);
      setError("Failed to delete category.");
    }
  };

  // QR Generator Action
  const handleGenerateQr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id) return;
    setQrGenerating(true);
    try {
      await api.post("/complaints/qr", {
        propertyId: activePg.id,
        building: qrBuilding,
        floor: qrFloor,
        roomNumber: qrRoomNumber,
      });
      setQrDialogOpen(false);
      setQrBuilding("");
      setQrFloor("");
      setQrRoomNumber("");
      fetchQrCodes();
      setSuccess("QR Code generated successfully.");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to generate QR Code.");
    } finally {
      setQrGenerating(false);
    }
  };

  const handleDeleteQr = async (qrId: string) => {
    if (!window.confirm("Are you sure you want to delete this QR code?")) return;
    setError(null);
    setSuccess(null);
    try {
      await api.delete(`/complaints/qr?id=${qrId}`);
      setSuccess("QR Code deleted successfully.");
      fetchQrCodes();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to delete QR Code.");
    }
  };

  // Edit & Delete handlers
  const handleOpenEdit = (ticket: any) => {
    setEditTicket(ticket);
    setEditRoomNumber(ticket.roomNumber || "");
    setEditResidentName(ticket.residentName || "");
    setEditMobileNumber(ticket.mobileNumber || "");
    setEditCategoryId(ticket.categoryId || "");
    setEditCategoryName(ticket.categoryName || "");
    setEditTitle(ticket.title || "");
    setEditDescription(ticket.description || "");
    setEditPriority(ticket.priority || "MEDIUM");
    setEditPreferredVisitTime(ticket.preferredVisitTime || "");
    setEditOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTicket) return;
    setEditSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await api.patch(`/complaints/${editTicket.id}`, {
        roomNumber: editRoomNumber,
        residentName: editResidentName,
        mobileNumber: editMobileNumber,
        categoryId: editCategoryId || null,
        categoryName: editCategoryName,
        title: editTitle,
        description: editDescription,
        priority: editPriority,
        preferredVisitTime: editPreferredVisitTime,
      });
      setSuccess("Complaint ticket updated successfully.");
      setEditOpen(false);
      fetchComplaints();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to update complaint ticket.");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteComplaint = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this complaint?")) return;
    setError(null);
    setSuccess(null);
    try {
      await api.delete(`/complaints/${id}`);
      setSuccess("Complaint ticket deleted successfully.");
      fetchComplaints();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to delete complaint ticket.");
    }
  };

  // Quick Update Status Action
  const handleQuickStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !activePg?.id) return;
    try {
      await api.patch(`/pg/${selectedTicket.pgId}/complaints?complaintId=${selectedTicket.id}`, {
        status: newStatus,
        timelineRemarks: statusNotes || `Status updated to ${newStatus}`,
      });
      setStatusOpen(false);
      setSelectedTicket(null);
      setStatusNotes("");
      fetchComplaints();
      setSuccess("Status updated successfully.");
    } catch (err: any) {
      console.error(err);
      setError("Failed to update status.");
    }
  };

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
      {/* Header Title */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" }, gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            Enterprise Complaint Management
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Public QR-code enabled resident service desk with direct technician contact
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={fetchComplaints} size="small">
            Refresh
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<QrCodeIcon />}
            onClick={() => setQrDialogOpen(true)}
            size="small"
          >
            Generate QR Code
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

      {/* STAT CARDS GRID */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderLeft: "4px solid #3b82f6" }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase" }}>
                Total Complaints
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5 }}>
                {summary.total}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderLeft: "4px solid #ef4444" }}>
            <CardContent sx={{ py: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase" }}>
                  New / Unassigned
                </Typography>
                <NewIcon color="error" fontSize="small" />
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#ef4444", mt: 0.5 }}>
                {summary.new}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderLeft: "4px solid #f59e0b" }}>
            <CardContent sx={{ py: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase" }}>
                  In Progress
                </Typography>
                <InProgressIcon color="warning" fontSize="small" />
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#f59e0b", mt: 0.5 }}>
                {summary.inProgress + summary.assigned}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderLeft: "4px solid #10b981" }}>
            <CardContent sx={{ py: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase" }}>
                  Resolved / Closed
                </Typography>
                <ClosedIcon color="success" fontSize="small" />
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#10b981", mt: 0.5 }}>
                {summary.resolved + summary.closed}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* High Priority & Avg Resolution Time Row */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyBetween: "space-between", border: "1px solid #fee2e2", background: "#fef2f2" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <HighPriorityIcon color="error" />
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#991b1b" }}>
                  High Priority Tickets: {summary.highPriority}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Requires urgent electrician/plumber dispatch
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyBetween: "space-between", border: "1px solid #e0f2fe", background: "#f0f9ff" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <InProgressIcon color="info" />
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#075985" }}>
                  Average Resolution Time: {summary.avgResolutionHours > 0 ? `${summary.avgResolutionHours} Hours` : "< 2 Hours"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Calculated from submission to marked resolved
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* DASHBOARD TABS NAVIGATION */}
      <Paper sx={{ width: "100%", borderRadius: 3, border: "1px solid #e2e8f0", mb: 3 }}>
        <Tabs
          value={tabIndex}
          onChange={(_, val) => setTabIndex(val)}
          indicatorColor="primary"
          textColor="primary"
          sx={{ borderBottom: 1, borderColor: "divider", px: 2 }}
        >
          <Tab label="Complaints Tickets" sx={{ fontWeight: 700 }} />
          <Tab label="Master Categories" icon={<CategoryIcon />} iconPosition="start" sx={{ fontWeight: 700 }} />
          <Tab label="QR Code Manager" icon={<QrCodeIcon />} iconPosition="start" sx={{ fontWeight: 700 }} />
          <Tab label="Staff Directory" icon={<TechnicianIcon />} iconPosition="start" sx={{ fontWeight: 700 }} />
        </Tabs>

        {/* TAB 1: COMPLAINTS TICKET LIST */}
        <CustomTabPanel value={tabIndex} index={0}>
          <Box sx={{ px: 3, pb: 3 }}>
            {/* Filter Controls Bar */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  select
                  label="Filter by Status"
                  fullWidth
                  size="small"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="ALL">All Statuses</MenuItem>
                  <MenuItem value="NEW">NEW</MenuItem>
                  <MenuItem value="ASSIGNED">ASSIGNED</MenuItem>
                  <MenuItem value="IN_PROGRESS">IN_PROGRESS</MenuItem>
                  <MenuItem value="RESOLVED">RESOLVED</MenuItem>
                  <MenuItem value="CLOSED">CLOSED</MenuItem>
                  <MenuItem value="REJECTED">REJECTED</MenuItem>
                  <MenuItem value="CANCELLED">CANCELLED</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  select
                  label="Filter by Category"
                  fullWidth
                  size="small"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <MenuItem value="ALL">All Categories</MenuItem>
                  {categories.map((c) => (
                    <MenuItem key={c.id} value={c.name}>
                      {c.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  select
                  label="Filter Priority"
                  fullWidth
                  size="small"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <MenuItem value="ALL">All Priorities</MenuItem>
                  <MenuItem value="HIGH">HIGH</MenuItem>
                  <MenuItem value="MEDIUM">MEDIUM</MenuItem>
                  <MenuItem value="LOW">LOW</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <form onSubmit={handleSearchSubmit}>
                  <TextField
                    label="Search Ticket / Room / Resident"
                    fullWidth
                    size="small"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </form>
              </Grid>
            </Grid>

            {loading ? (
              <Box sx={{ display: "flex", justifyCenter: "center", py: 8 }}>
                <CircularProgress />
              </Box>
            ) : complaints.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 8 }}>
                <Typography color="text.secondary">No complaint tickets match the selected filters.</Typography>
              </Box>
            ) : (
              <Grid container spacing={2}>
                {complaints.map((comp) => {
                  const isHighPriority = comp.priority === "HIGH";

                  return (
                    <Grid size={{ xs: 12 }} key={comp.id}>
                      <Card
                        sx={{
                          border: isHighPriority ? "2px solid #ef4444" : "1px solid #e2e8f0",
                          borderRadius: 3,
                          boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                        }}
                      >
                        <CardContent sx={{ p: 2.5 }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 1, mb: 1 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#1e293b" }}>
                                {comp.complaintNumber}
                              </Typography>
                              <Chip
                                label={comp.priority || "MEDIUM"}
                                size="small"
                                color={comp.priority === "HIGH" ? "error" : comp.priority === "LOW" ? "info" : "warning"}
                                sx={{ fontWeight: 800, height: 22 }}
                              />
                              <Chip label={comp.categoryName} size="small" variant="outlined" sx={{ fontWeight: 600, height: 22 }} />
                            </Box>

                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <Chip
                                label={comp.status}
                                size="small"
                                color={
                                  comp.status === "NEW"
                                    ? "error"
                                    : comp.status === "IN_PROGRESS"
                                    ? "warning"
                                    : comp.status === "RESOLVED" || comp.status === "CLOSED"
                                    ? "success"
                                    : "default"
                                }
                                sx={{ fontWeight: 700 }}
                              />
                              <Button
                                component={Link}
                                href={`/complaints/${comp.id}`}
                                size="small"
                                variant="outlined"
                                startIcon={<ViewIcon />}
                              >
                                View Details & Call Tech
                              </Button>
                            </Box>
                          </Box>

                          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 16, mb: 0.5 }}>
                            {comp.title}
                          </Typography>

                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {comp.description}
                          </Typography>

                          <Divider sx={{ my: 1.5 }} />

                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                            <Box sx={{ display: "flex", gap: 2, fontSize: 13, color: "text.secondary", alignItems: "center", flexWrap: "wrap" }}>
                              <span>🏠 Room: <strong>{comp.roomNumber}</strong></span>
                              {comp.residentName && <span>👤 Resident: <strong>{comp.residentName}</strong></span>}
                              {comp.mobileNumber && (
                                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                  📞 Resident: <strong>{comp.mobileNumber}</strong>
                                  <IconButton
                                    size="small"
                                    href={`tel:${comp.mobileNumber}`}
                                    sx={{ p: 0.2, ml: 0.5 }}
                                    color="info"
                                    title="Call Resident"
                                  >
                                    <PhoneIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    href={`https://wa.me/${comp.mobileNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                      `Hi ${comp.residentName || "Resident"}, I am contacting you regarding your complaint: "${comp.title}" (Room ${comp.roomNumber}).`
                                    )}`}
                                    target="_blank"
                                    sx={{ p: 0.2 }}
                                    color="success"
                                    title="WhatsApp Resident"
                                  >
                                    <WhatsAppIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </span>
                              )}
                            </Box>

                            <Box sx={{ display: "flex", gap: 1 }}>
                              <Button
                                size="small"
                                variant="outlined"
                                color="primary"
                                startIcon={<EditIcon />}
                                onClick={() => handleOpenEdit(comp)}
                              >
                                Edit
                              </Button>

                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                startIcon={<DeleteIcon />}
                                onClick={() => handleDeleteComplaint(comp.id)}
                              >
                                Delete
                              </Button>

                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                startIcon={<ResolveIcon />}
                                onClick={() => {
                                  setSelectedTicket(comp);
                                  setNewStatus("RESOLVED");
                                  setStatusOpen(true);
                                }}
                              >
                                Update Status
                              </Button>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
        </CustomTabPanel>

        {/* TAB 2: MASTER CATEGORIES MANAGEMENT */}
        <CustomTabPanel value={tabIndex} index={1}>
          <Box sx={{ px: 3, pb: 3 }}>
            <Box sx={{ display: "flex", justifyBetween: "space-between", alignItems: "center", mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Master Complaint Categories ({categories.length})
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setEditingCatId(null);
                  setCatName("");
                  setCatDesc("");
                  setCatDialogOpen(true);
                }}
              >
                Add Category
              </Button>
            </Box>

            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 3 }}>
              <Table>
                <TableHead sx={{ background: "#f8fafc" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Category Name</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Description</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 800 }} align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {categories.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell sx={{ fontWeight: 700 }}>{cat.name}</TableCell>
                      <TableCell color="text.secondary">{cat.description || "-"}</TableCell>
                      <TableCell>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={cat.isActive}
                              onChange={() => handleToggleCatActive(cat)}
                              color="success"
                            />
                          }
                          label={cat.isActive ? "Active" : "Disabled"}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          color="primary"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setCatName(cat.name);
                            setCatDesc(cat.description || "");
                            setCatDialogOpen(true);
                          }}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton color="error" onClick={() => handleDeleteCategory(cat.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </CustomTabPanel>

        {/* TAB 3: QR CODE GENERATOR & PRINT MANAGER */}
        <CustomTabPanel value={tabIndex} index={2}>
          <Box sx={{ px: 3, pb: 3 }}>
            <Box sx={{ display: "flex", justifyBetween: "space-between", alignItems: "center", mb: 3 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Property QR Code Directory ({qrCodes.length})
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Print and attach QR codes to rooms, doors, or floors for instant resident scanning
                </Typography>
              </Box>

              <Button
                variant="contained"
                color="success"
                startIcon={<QrCodeIcon />}
                onClick={() => setQrDialogOpen(true)}
              >
                Generate New QR Code
              </Button>
            </Box>

            {qrCodes.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 8, border: "2px dashed #cbd5e1", borderRadius: 3 }}>
                <QrCodeIcon sx={{ fontSize: 48, color: "#94a3b8", mb: 1 }} />
                <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
                  No QR codes generated for this property yet.
                </Typography>
                <Button variant="outlined" sx={{ mt: 2 }} onClick={() => setQrDialogOpen(true)}>
                  Generate First QR Code
                </Button>
              </Box>
            ) : (
              <Grid container spacing={3}>
                {qrCodes.map((qr) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={qr.id}>
                    <Card sx={{ border: "1px solid #e2e8f0", borderRadius: 3, textAlign: "center", p: 2 }}>
                      <Box sx={{ width: 180, height: 180, mx: "auto", my: 1, p: 1, border: "1px solid #cbd5e1", borderRadius: 2 }}>
                        {qr.qrImage ? (
                          <img src={qr.qrImage} alt="QR Code" style={{ width: "100%", height: "100%" }} />
                        ) : (
                          <QrCodeIcon sx={{ fontSize: 100, color: "#94a3b8", mt: 4 }} />
                        )}
                      </Box>

                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mt: 1 }}>
                        {qr.pg?.name || "Property QR"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        {qr.roomNumber ? `Room Number: ${qr.roomNumber}` : "Building / Floor QR Code"}
                      </Typography>

                      <Box sx={{ display: "flex", justifyContent: "center", gap: 1, mt: 2, flexWrap: "wrap" }}>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<PrintIcon />}
                          onClick={() => {
                            setSelectedQrPrint(qr);
                            setTimeout(() => window.print(), 300);
                          }}
                        >
                          Print Label
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          href={`/c/${qr.token}`}
                          target="_blank"
                        >
                          Open Link
                        </Button>
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => handleDeleteQr(qr.id)}
                          sx={{ border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: 2 }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </CustomTabPanel>

        {/* TAB 4: STAFF DIRECTORY */}
        <CustomTabPanel value={tabIndex} index={3}>
          <Box sx={{ px: 3, pb: 3 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Property Maintenance Staff & Technicians
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Direct contact information for property electricians, plumbers, caretakers, and cleaners.
                </Typography>
              </Box>
            </Box>

            {staffList.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 8, border: "2px dashed #cbd5e1", borderRadius: 3 }}>
                <TechnicianIcon sx={{ fontSize: 48, color: "#94a3b8", mb: 1 }} />
                <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
                  No staff members added for this property yet.
                </Typography>
                <Button variant="outlined" sx={{ mt: 2 }} component={Link} href="/staff">
                  Add Staff Member
                </Button>
              </Box>
            ) : (
              <Grid container spacing={3}>
                {staffList.map((staff) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={staff.id}>
                    <Card sx={{ border: "1px solid #e2e8f0", borderRadius: 3, p: 2 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                        <Avatar sx={{ bgcolor: "#0284c7", width: 44, height: 44, fontWeight: 700 }}>
                          {staff.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                            {staff.name}
                          </Typography>
                          <Chip
                            label={staff.role}
                            size="small"
                            color="primary"
                            sx={{ height: 20, fontSize: 10, fontWeight: 700 }}
                          />
                        </Box>
                      </Box>

                      <Typography variant="body2" sx={{ color: "#475569", mb: 2, fontWeight: 600 }}>
                        📞 {staff.phone} {staff.shift && `(${staff.shift} Shift)`}
                      </Typography>

                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="info"
                          startIcon={<PhoneIcon />}
                          href={`tel:${staff.phone}`}
                          sx={{ textTransform: "none", flexGrow: 1 }}
                        >
                          Call
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<WhatsAppIcon />}
                          href={`https://wa.me/${staff.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                            `Hello ${staff.name}, is there any update on the property tasks?`
                          )}`}
                          target="_blank"
                          sx={{ textTransform: "none", flexGrow: 1 }}
                        >
                          WhatsApp
                        </Button>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </CustomTabPanel>
      </Paper>

      {/* Category Dialog */}
      <Dialog open={catDialogOpen} onClose={() => setCatDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingCatId ? "Edit Complaint Category" : "Add Master Category"}
        </DialogTitle>
        <form onSubmit={handleSaveCategory}>
          <DialogContent>
            <TextField
              label="Category Name *"
              fullWidth
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              label="Description (Optional)"
              fullWidth
              multiline
              rows={2}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setCatDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save Category
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* QR Generator Dialog */}
      <Dialog open={qrDialogOpen} onClose={() => setQrDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Generate QR Code</DialogTitle>
        <form onSubmit={handleGenerateQr}>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Generate a unique QR code for your residents to scan and report issues.
            </Typography>

            <TextField
              label="Building / Block Name (Optional)"
              placeholder="e.g. Block A"
              fullWidth
              value={qrBuilding}
              onChange={(e) => setQrBuilding(e.target.value)}
              sx={{ mb: 2 }}
            />

            <TextField
              label="Floor (Optional)"
              placeholder="e.g. Floor 1"
              fullWidth
              value={qrFloor}
              onChange={(e) => setQrFloor(e.target.value)}
              sx={{ mb: 2 }}
            />

            <TextField
              label="Room Number (Optional)"
              placeholder="e.g. 102"
              fullWidth
              value={qrRoomNumber}
              onChange={(e) => setQrRoomNumber(e.target.value)}
              helperText="Leave empty if generating a general building QR"
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setQrDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={qrGenerating}>
              {qrGenerating ? "Generating..." : "Generate QR"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Edit Complaint Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Edit Complaint Ticket</DialogTitle>
        <form onSubmit={handleSaveEdit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Room Number *"
                  fullWidth
                  required
                  value={editRoomNumber}
                  onChange={(e) => setEditRoomNumber(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Resident Name"
                  fullWidth
                  value={editResidentName}
                  onChange={(e) => setEditResidentName(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Resident Mobile"
                  fullWidth
                  value={editMobileNumber}
                  onChange={(e) => setEditMobileNumber(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Category *"
                  fullWidth
                  required
                  value={editCategoryName}
                  onChange={(e) => {
                    setEditCategoryName(e.target.value);
                    const matched = categories.find((c) => c.name === e.target.value);
                    if (matched) setEditCategoryId(matched.id);
                  }}
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.name}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Priority *"
                  fullWidth
                  required
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as any)}
                >
                  <MenuItem value="LOW">LOW</MenuItem>
                  <MenuItem value="MEDIUM">MEDIUM</MenuItem>
                  <MenuItem value="HIGH">HIGH</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Preferred Visit Time"
                  fullWidth
                  value={editPreferredVisitTime}
                  onChange={(e) => setEditPreferredVisitTime(e.target.value)}
                  placeholder="e.g. Morning, Evening"
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Complaint Title *"
                  fullWidth
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Description *"
                  fullWidth
                  required
                  multiline
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={editSubmitting}>
              {editSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Quick Update Status Dialog */}
      <Dialog open={statusOpen} onClose={() => setStatusOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Update Status</DialogTitle>
        <form onSubmit={handleQuickStatusUpdate}>
          <DialogContent>
            <TextField
              select
              label="New Status"
              fullWidth
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              sx={{ mb: 2 }}
            >
              <MenuItem value="NEW">NEW</MenuItem>
              <MenuItem value="ASSIGNED">ASSIGNED</MenuItem>
              <MenuItem value="IN_PROGRESS">IN_PROGRESS</MenuItem>
              <MenuItem value="RESOLVED">RESOLVED</MenuItem>
              <MenuItem value="CLOSED">CLOSED</MenuItem>
              <MenuItem value="REJECTED">REJECTED</MenuItem>
              <MenuItem value="CANCELLED">CANCELLED</MenuItem>
            </TextField>

            <TextField
              label="Remarks / Resolution Notes"
              fullWidth
              multiline
              rows={3}
              placeholder="Enter work details or resolution remarks..."
              value={statusNotes}
              onChange={(e) => setStatusNotes(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setStatusOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save Status
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Hidden Printable QR Layout */}
      {selectedQrPrint && (
        <Box sx={{ display: "none", "@media print": { display: "block", textAlign: "center", p: 4 } }}>
          <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>
            {selectedQrPrint.pg?.name || "RentPGMS Property"}
          </Typography>
          <Typography variant="h6" sx={{ color: "#475569", mb: 3 }}>
            {selectedQrPrint.roomNumber ? `Room ${selectedQrPrint.roomNumber}` : "Resident Service Desk QR"}
          </Typography>
          <Box sx={{ width: 300, height: 300, mx: "auto", my: 2 }}>
            <img src={selectedQrPrint.qrImage} alt="Print QR" style={{ width: "100%", height: "100%" }} />
          </Box>
          <Typography variant="body1" sx={{ fontWeight: 700, mt: 2 }}>
            Scan QR Code to Raise Maintenance Ticket
          </Typography>
        </Box>
      )}
    </DashboardLayout>
  );
}
