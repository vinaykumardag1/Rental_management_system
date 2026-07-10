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
} from "@mui/material";
import { Add as AddIcon, AssignmentInd as AssignIcon, TaskAlt as ResolveIcon } from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

export default function ComplaintsPage() {
  const { activePg, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Raise Complaint Dialog State
  const [raiseOpen, setRaiseOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Electricity");
  const [raiseSubmitting, setRaiseSubmitting] = useState(false);

  // Assign Staff State
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [assignSubmitting, setAssignSubmitting] = useState(false);

  const fetchData = async () => {
    if (!activePg?.id) return;
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch complaints
      const compRes = await api.get(`/pg/${activePg.id}/complaints`);
      setComplaints(compRes.data);

      // 2. Fetch staff list for assignment (only if owner/manager/admin)
      if (user?.role === "PG_OWNER" || user?.role === "MANAGER" || user?.role === "SUPER_ADMIN") {
        // We will just provide standard options or mock staff details
        setStaffList([
          { id: "staff-1", name: "Ramesh (Electrician)" },
          { id: "staff-2", name: "Sohan (Cleaner)" },
          { id: "staff-3", name: "Hari (Cook)" },
          { id: "staff-4", name: "Vikram (Watchman)" },
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch complaints ticket logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activePg?.id]);

  const handleOpenRaise = () => setRaiseOpen(true);
  const handleCloseRaise = () => {
    setRaiseOpen(false);
    setTitle("");
    setDescription("");
    setCategory("Electricity");
  };

  const handleRaiseComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id) return;
    setRaiseSubmitting(true);
    setError(null);

    try {
      await api.post(`/pg/${activePg.id}/complaints`, { title, description, category });
      handleCloseRaise();
      fetchData();
      setSuccess("Complaint ticket raised successfully.");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to raise complaint.");
    } finally {
      setRaiseSubmitting(false);
    }
  };

  const handleOpenAssign = (complaint: any) => {
    setSelectedComplaint(complaint);
    setSelectedStaffId(complaint.assignedStaffId || "");
    setAssignOpen(true);
  };

  const handleCloseAssign = () => {
    setAssignOpen(false);
    setSelectedComplaint(null);
    setSelectedStaffId("");
  };

  const handleAssignStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id || !selectedComplaint) return;
    setAssignSubmitting(true);
    setError(null);

    try {
      await api.patch(`/pg/${selectedComplaint.pgId}/complaints?complaintId=${selectedComplaint.id}`, {
        assignedStaffId: selectedStaffId || null,
        status: selectedStaffId ? "ASSIGNED" : "OPEN",
      });
      handleCloseAssign();
      fetchData();
      setSuccess("Staff assigned to complaint ticket.");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to assign staff.");
    } finally {
      setAssignSubmitting(false);
    }
  };

  const handleResolveComplaint = async (complaint: any) => {
    if (!activePg?.id) return;
    try {
      await api.patch(`/pg/${complaint.pgId}/complaints?complaintId=${complaint.id}`, {
        status: "RESOLVED",
      });
      fetchData();
      setSuccess("Complaint resolved successfully.");
    } catch (err: any) {
      console.error(err);
      setError("Failed to resolve complaint.");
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

  const isTenant = user?.role === "TENANT";

  return (
    <DashboardLayout>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Complaints Log
        </Typography>
        {isTenant && (
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={handleOpenRaise}>
            Raise Complaint
          </Button>
        )}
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
      ) : complaints.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 10 }}>
          <Typography color="text.secondary">No complaints registered in this PG.</Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
            {complaints.map((comp) => {
            const isResolved = comp.status === "RESOLVED" || comp.status === "CLOSED";
            return (
              <Grid size={{ xs: 12 }} key={comp.id}>
                <Card sx={{ border: "1px solid #e2e8f0" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                      <Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {comp.title}
                          </Typography>
                          <Chip label={comp.category} size="small" color="primary" variant="outlined" sx={{ height: 20 }} />
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          Raised by: <strong>{comp.tenant?.name}</strong> {comp.pg?.name && `| Property: ${comp.pg.name}`} | Date: {new Date(comp.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Chip
                          label={comp.status}
                          size="small"
                          color={isResolved ? "success" : comp.status === "OPEN" ? "error" : "warning"}
                          sx={{ fontWeight: 600, textTransform: "uppercase" }}
                        />
                      </Box>
                    </Box>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      {comp.description}
                    </Typography>

                    <Divider sx={{ mb: 2 }} />

                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Typography variant="body2" color="text.secondary">
                        Assigned Staff: <strong>{comp.assignedStaff?.name || "Unassigned"}</strong>
                      </Typography>

                      {!isResolved && !isTenant && (
                        <Box sx={{ display: "flex", gap: 1 }}>
                          <Button
                            variant="outlined"
                            size="small"
                            color="info"
                            startIcon={<AssignIcon />}
                            onClick={() => handleOpenAssign(comp)}
                          >
                            Assign Staff
                          </Button>
                          <Button
                            variant="contained"
                            size="small"
                            color="success"
                            startIcon={<ResolveIcon />}
                            onClick={() => handleResolveComplaint(comp)}
                          >
                            Resolve
                          </Button>
                        </Box>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Raise Complaint Dialog */}
      <Dialog open={raiseOpen} onClose={handleCloseRaise} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Raise Complaint</DialogTitle>
        <form onSubmit={handleRaiseComplaint}>
          <DialogContent>
            <TextField
              label="Subject / Title"
              placeholder="e.g. WiFi not working in Room 101"
              fullWidth
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              sx={{ mb: 2 }}
            />

            <TextField
              select
              label="Category"
              fullWidth
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              sx={{ mb: 2 }}
            >
              <MenuItem value="Electricity">Electricity</MenuItem>
              <MenuItem value="Water">Water</MenuItem>
              <MenuItem value="Food">Food</MenuItem>
              <MenuItem value="Cleaning">Cleaning</MenuItem>
              <MenuItem value="Internet">Internet</MenuItem>
              <MenuItem value="Security">Security</MenuItem>
              <MenuItem value="Washroom">Washroom</MenuItem>
              <MenuItem value="Others">Others</MenuItem>
            </TextField>

            <TextField
              label="Describe your problem"
              placeholder="Enter details of the issue so staff can debug..."
              fullWidth
              multiline
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseRaise}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={raiseSubmitting}>
              {raiseSubmitting ? "Submitting..." : "Submit Complaint"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Assign Staff Dialog */}
      <Dialog open={assignOpen} onClose={handleCloseAssign} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Assign Staff</DialogTitle>
        <form onSubmit={handleAssignStaff}>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Select a staff member to allocate to this ticket.
            </Typography>

            <TextField
              select
              label="Select Staff Member"
              fullWidth
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              required
            >
              <MenuItem value="">Unassign / Reset</MenuItem>
              {staffList.map((staff) => (
                <MenuItem key={staff.id} value={staff.id}>
                  {staff.name}
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseAssign}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={assignSubmitting}>
              {assignSubmitting ? "Assigning..." : "Confirm Assignment"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
