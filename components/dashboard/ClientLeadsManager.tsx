"use client";

import React, { useState, useEffect } from "react";
import {
  Paper,
  Box,
  Typography,
  Grid,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  Tooltip,
  Alert,
  CircularProgress,
  Snackbar,
} from "@mui/material";
import {
  Search as SearchIcon,
  Phone as PhoneIcon,
  Mail as MailIcon,
  Business as BusinessIcon,
  LocationOn as LocationIcon,
  CallMade as CallIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  CheckCircle as CheckCircleIcon,
  HourglassEmpty as PendingIcon,
  Star as StarIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import api from "@/lib/api";

interface ClientInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyName?: string;
  city?: string;
  planInterest?: string;
  message?: string;
  status: "NEW" | "CONTACTED" | "CALL_SCHEDULED" | "CONVERTED" | "REJECTED";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export default function ClientLeadsManager() {
  const [leads, setLeads] = useState<ClientInquiry[]>([]);
  const [counts, setCounts] = useState({
    total: 0,
    newLeads: 0,
    contacted: 0,
    callScheduled: 0,
    converted: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedTab, setSelectedTab] = useState("ALL");

  // Call Notes Dialog State
  const [selectedLead, setSelectedLead] = useState<ClientInquiry | null>(null);
  const [editStatus, setEditStatus] = useState<string>("NEW");
  const [editNotes, setEditNotes] = useState<string>("");
  const [saving, setSaving] = useState(false);

  // Snackbar Toast
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const statusFilter = selectedTab === "ALL" ? "" : selectedTab;
      const res = await api.get(`/admin/leads?search=${encodeURIComponent(search)}&status=${statusFilter}`);
      setLeads(res.data.leads || []);
      setCounts(res.data.counts || { total: 0, newLeads: 0, contacted: 0, callScheduled: 0, converted: 0 });
    } catch (err) {
      console.error("Failed to load client leads:", err);
      setSnackbar({ open: true, message: "Failed to load client inquiries", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [selectedTab]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLeads();
  };

  const handleOpenEdit = (lead: ClientInquiry) => {
    setSelectedLead(lead);
    setEditStatus(lead.status);
    setEditNotes(lead.notes || "");
  };

  const handleSaveLead = async () => {
    if (!selectedLead) return;
    setSaving(true);
    try {
      await api.patch(`/admin/leads/${selectedLead.id}`, {
        status: editStatus,
        notes: editNotes,
      });
      setSnackbar({ open: true, message: "Lead updated successfully", severity: "success" });
      setSelectedLead(null);
      fetchLeads();
    } catch (err) {
      console.error("Error updating lead:", err);
      setSnackbar({ open: true, message: "Failed to update lead details", severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLead = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete inquiry from ${name}?`)) return;
    try {
      await api.delete(`/admin/leads/${id}`);
      setSnackbar({ open: true, message: "Lead deleted successfully", severity: "success" });
      fetchLeads();
    } catch (err) {
      setSnackbar({ open: true, message: "Failed to delete lead", severity: "error" });
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setSnackbar({ open: true, message: `${label} copied to clipboard!`, severity: "success" });
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case "NEW":
        return <Chip label="New Lead" color="error" size="small" sx={{ fontWeight: 700 }} />;
      case "CONTACTED":
        return <Chip label="Contacted" color="info" size="small" sx={{ fontWeight: 600 }} />;
      case "CALL_SCHEDULED":
        return <Chip label="Call Scheduled" color="warning" size="small" sx={{ fontWeight: 600 }} />;
      case "CONVERTED":
        return <Chip label="Converted" color="success" size="small" sx={{ fontWeight: 700 }} />;
      case "REJECTED":
        return <Chip label="Rejected" color="default" size="small" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  return (
    <Paper sx={{ p: 3, borderRadius: 3, border: "1px solid", borderColor: "divider", mb: 4 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, display: "flex", alignItems: "center", gap: 1 }}>
            <PhoneIcon color="primary" /> Client Call Requests & Landing Page Leads
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage prospective PG client inquiries, place direct calls, update call statuses, and store client notes.
          </Typography>
        </Box>
        <Button
          startIcon={<RefreshIcon />}
          variant="outlined"
          size="small"
          onClick={fetchLeads}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {/* KPI Counters */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 2.4 }}>
          <Paper elevation={0} sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2, textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>Total Leads</Typography>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>{counts.total}</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 2.4 }}>
          <Paper elevation={0} sx={{ p: 2, bgcolor: "error.50", borderRadius: 2, textAlign: "center", border: "1px solid", borderColor: "error.light" }}>
            <Typography variant="caption" color="error.main" sx={{ fontWeight: 700 }}>New (Pending Call)</Typography>
            <Typography variant="h5" color="error.main" sx={{ fontWeight: 800 }}>{counts.newLeads}</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 2.4 }}>
          <Paper elevation={0} sx={{ p: 2, bgcolor: "warning.50", borderRadius: 2, textAlign: "center" }}>
            <Typography variant="caption" color="warning.dark" sx={{ fontWeight: 600 }}>Call Scheduled</Typography>
            <Typography variant="h5" color="warning.dark" sx={{ fontWeight: 800 }}>{counts.callScheduled}</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 2.4 }}>
          <Paper elevation={0} sx={{ p: 2, bgcolor: "info.50", borderRadius: 2, textAlign: "center" }}>
            <Typography variant="caption" color="info.main" sx={{ fontWeight: 600 }}>Contacted</Typography>
            <Typography variant="h5" color="info.main" sx={{ fontWeight: 800 }}>{counts.contacted}</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 2.4 }}>
          <Paper elevation={0} sx={{ p: 2, bgcolor: "success.50", borderRadius: 2, textAlign: "center" }}>
            <Typography variant="caption" color="success.main" sx={{ fontWeight: 700 }}>Converted Clients</Typography>
            <Typography variant="h5" color="success.main" sx={{ fontWeight: 800 }}>{counts.converted}</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filter Tabs & Search Bar */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
        <Tabs
          value={selectedTab}
          onChange={(_, val) => setSelectedTab(val)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label={`All (${counts.total})`} value="ALL" sx={{ fontWeight: 600 }} />
          <Tab label={`New (${counts.newLeads})`} value="NEW" sx={{ fontWeight: 700, color: "error.main" }} />
          <Tab label={`Contacted (${counts.contacted})`} value="CONTACTED" />
          <Tab label={`Call Scheduled (${counts.callScheduled})`} value="CALL_SCHEDULED" />
          <Tab label={`Converted (${counts.converted})`} value="CONVERTED" />
          <Tab label="Rejected" value="REJECTED" />
        </Tabs>

        <form onSubmit={handleSearchSubmit} style={{ marginBottom: 8 }}>
          <TextField
            size="small"
            placeholder="Search by name, phone, city..."
            value={search}
            onChange={handleSearchChange}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}

            sx={{ width: 260 }}
          />
        </form>
      </Box>

      {/* Leads Table */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
        </Box>
      ) : leads.length === 0 ? (
        <Alert severity="info" sx={{ my: 2 }}>
          No client leads found matching the current criteria.
        </Alert>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ bgcolor: "action.hover" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Client Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Phone Number</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Property & Location</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Plan / Interest</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Submitted Date</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Call Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead.id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {lead.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {lead.email}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: "primary.main" }}>
                        {lead.phone}
                      </Typography>
                      <Tooltip title="Copy Phone Number">
                        <IconButton size="small" onClick={() => copyToClipboard(lead.phone, "Phone number")}>
                          <CopyIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {lead.propertyName || lead.city ? (
                      <>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {lead.propertyName || "PG Property"}
                        </Typography>
                        {lead.city && (
                          <Typography variant="caption" color="text.secondary">
                            📍 {lead.city}
                          </Typography>
                        )}
                      </>
                    ) : (
                      <Typography variant="caption" color="text.secondary">N/A</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip label={lead.planInterest || "General"} size="small" variant="outlined" color="primary" />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(lead.createdAt).toLocaleDateString()} {new Date(lead.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                  </TableCell>
                  <TableCell>{getStatusChip(lead.status)}</TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                      <Button
                        component="a"
                        href={`tel:${lead.phone}`}
                        variant="contained"
                        color="success"
                        size="small"
                        startIcon={<CallIcon />}
                        sx={{ textTransform: "none", fontWeight: 700 }}
                      >
                        Call
                      </Button>
                      <Tooltip title="Update Call Notes & Status">
                        <IconButton size="small" color="primary" onClick={() => handleOpenEdit(lead)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Lead">
                        <IconButton size="small" color="error" onClick={() => handleDeleteLead(lead.id, lead.name)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Edit Call Notes & Status Modal */}
      <Dialog open={Boolean(selectedLead)} onClose={() => setSelectedLead(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, borderBottom: 1, borderColor: "divider" }}>
          Client Lead Details & Call Log
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedLead && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
              {/* Lead Information Card */}
              <Paper variant="outlined" sx={{ p: 2, bgcolor: "action.hover" }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{selectedLead.name}</Typography>
                <Grid container spacing={1} sx={{ mt: 0.5 }}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Phone:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      <a href={`tel:${selectedLead.phone}`} style={{ color: "#2563eb", textDecoration: "underline" }}>
                        {selectedLead.phone}
                      </a>
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Email:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedLead.email}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">PG / City:</Typography>
                    <Typography variant="body2">{selectedLead.propertyName || "N/A"} ({selectedLead.city || "N/A"})</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Plan Requested:</Typography>
                    <Typography variant="body2" color="primary.main" sx={{ fontWeight: 600 }}>{selectedLead.planInterest || "General Inquiry"}</Typography>
                  </Grid>
                </Grid>
                {selectedLead.message && (
                  <Box sx={{ mt: 1.5, pt: 1, borderTop: "1px dashed #ccc" }}>
                    <Typography variant="caption" color="text.secondary">Client Message:</Typography>
                    <Typography variant="body2" sx={{ fontStyle: "italic" }}>"{selectedLead.message}"</Typography>
                  </Box>
                )}
              </Paper>

              {/* Direct Call Quick Action */}
              <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                <Button
                  component="a"
                  href={`tel:${selectedLead.phone}`}
                  variant="contained"
                  color="success"
                  fullWidth
                  startIcon={<CallIcon />}
                  sx={{ py: 1, fontWeight: 700 }}
                >
                  Call Client Now ({selectedLead.phone})
                </Button>
              </Box>

              {/* Status Update */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
                  Call & Lead Status
                </Typography>
                <Select
                  fullWidth
                  size="small"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                >
                  <MenuItem value="NEW">New (Uncontacted)</MenuItem>
                  <MenuItem value="CONTACTED">Contacted (Spoke with client)</MenuItem>
                  <MenuItem value="CALL_SCHEDULED">Call / Demo Scheduled</MenuItem>
                  <MenuItem value="CONVERTED">Converted (Subscribed/Registered)</MenuItem>
                  <MenuItem value="REJECTED">Rejected / Not Interested</MenuItem>
                </Select>
              </Box>

              {/* Admin Call Notes */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
                  Super Admin Call Notes & History
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  placeholder="Record outcome of the call, e.g. Spoke with owner, has 80 beds PG in Koramangala. Interested in Growth Suite. Scheduled follow-up call tomorrow at 4 PM..."
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: 1, borderColor: "divider" }}>
          <Button onClick={() => setSelectedLead(null)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleSaveLead}
            variant="contained"
            color="primary"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Status & Notes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Paper>
  );
}
