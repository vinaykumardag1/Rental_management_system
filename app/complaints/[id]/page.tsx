"use client";

import React, { useState, useEffect, use } from "react";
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
  Breadcrumbs,
  Link as MuiLink,
} from "@mui/material";
import {
  ArrowBack as BackIcon,
  AssignmentInd as AssignIcon,
  TaskAlt as ResolveIcon,
  Schedule as TimelineIcon,
  Phone as PhoneIcon,
  WhatsApp as WhatsAppIcon,
  Image as ImageIcon,
  Edit as EditIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ComplaintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { activePg } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [complaint, setComplaint] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Status Change State
  const [statusOpen, setStatusOpen] = useState(false);
  const [newStatus, setNewStatus] = useState("IN_PROGRESS");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [updating, setUpdating] = useState(false);

  // Assign Tech State
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignedToName, setAssignedToName] = useState("");

  // Internal Note State
  const [noteOpen, setNoteOpen] = useState(false);
  const [internalNoteText, setInternalNoteText] = useState("");

  // Resolution State
  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [resolutionImageUrl, setResolutionImageUrl] = useState("");

  const fetchDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/complaints/${id}`);
      setComplaint(res.data);
      setNewStatus(res.data.status);
      setAssignedToName(res.data.assignedTo || "");
    } catch (err: any) {
      console.error(err);
      setError("Failed to load complaint ticket details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id) return;
    setUpdating(true);
    setError(null);
    try {
      await api.patch(`/pg/${complaint.pgId}/complaints?complaintId=${complaint.id}`, {
        status: newStatus,
        timelineRemarks: statusRemarks || `Status changed to ${newStatus}`,
      });
      setStatusOpen(false);
      setStatusRemarks("");
      fetchDetail();
      setSuccess("Ticket status updated.");
    } catch (err: any) {
      console.error(err);
      setError("Failed to update ticket status.");
    } finally {
      setUpdating(false);
    }
  };

  const handleAssignTech = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id || !assignedToName.trim()) return;
    setUpdating(true);
    try {
      await api.patch(`/pg/${complaint.pgId}/complaints?complaintId=${complaint.id}`, {
        assignedTo: assignedToName.trim(),
        status: complaint.status === "NEW" ? "ASSIGNED" : complaint.status,
        timelineRemarks: `Assigned technician: ${assignedToName.trim()}`,
      });
      setAssignOpen(false);
      fetchDetail();
      setSuccess("Technician assigned successfully.");
    } catch (err: any) {
      console.error(err);
      setError("Failed to assign technician.");
    } finally {
      setUpdating(false);
    }
  };

  const handleAddInternalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!internalNoteText.trim()) return;
    setUpdating(true);
    try {
      await api.patch(`/pg/${complaint.pgId}/complaints?complaintId=${complaint.id}`, {
        internalNotes: internalNoteText.trim(),
        timelineAction: "Internal Note Added",
        timelineRemarks: internalNoteText.trim(),
      });
      setNoteOpen(false);
      setInternalNoteText("");
      fetchDetail();
      setSuccess("Internal note added.");
    } catch (err: any) {
      console.error(err);
      setError("Failed to add internal note.");
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkResolved = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await api.patch(`/pg/${complaint.pgId}/complaints?complaintId=${complaint.id}`, {
        status: "RESOLVED",
        resolutionNotes: resolutionNotes.trim(),
        resolutionImages: resolutionImageUrl.trim() ? [resolutionImageUrl.trim()] : [],
        timelineAction: "Marked as Resolved",
        timelineRemarks: resolutionNotes.trim() || "Ticket marked as resolved",
      });
      setResolveOpen(false);
      setResolutionNotes("");
      setResolutionImageUrl("");
      fetchDetail();
      setSuccess("Complaint marked as resolved.");
    } catch (err: any) {
      console.error(err);
      setError("Failed to resolve complaint.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress color="primary" />
        </Box>
      </DashboardLayout>
    );
  }

  if (error || !complaint) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4 }}>
          <Alert severity="error">{error || "Complaint ticket not found."}</Alert>
          <Button variant="outlined" sx={{ mt: 2 }} onClick={() => router.push("/complaints")}>
            Back to Complaints Dashboard
          </Button>
        </Box>
      </DashboardLayout>
    );
  }

  const isHighPriority = complaint.priority === "HIGH";
  const isResolved = complaint.status === "RESOLVED" || complaint.status === "CLOSED";

  return (
    <DashboardLayout>
      {/* Navigation Breadcrumb */}
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs sx={{ mb: 1 }}>
          <MuiLink component={Link} href="/complaints" underline="hover" color="inherit">
            Complaints Dashboard
          </MuiLink>
          <Typography color="text.primary" sx={{ fontWeight: 700 }}>
            {complaint.complaintNumber}
          </Typography>
        </Breadcrumbs>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<BackIcon />}
              onClick={() => router.push("/complaints")}
            >
              Back
            </Button>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              Ticket #{complaint.complaintNumber}
            </Typography>
            <Chip
              label={complaint.priority || "MEDIUM"}
              color={isHighPriority ? "error" : "warning"}
              sx={{ fontWeight: 800 }}
            />
            <Chip
              label={complaint.status}
              color={
                complaint.status === "NEW"
                  ? "error"
                  : complaint.status === "IN_PROGRESS"
                  ? "warning"
                  : isResolved
                  ? "success"
                  : "default"
              }
              sx={{ fontWeight: 700 }}
            />
          </Box>

          <Box sx={{ display: "flex", gap: 1 }}>
            <Button variant="outlined" color="info" startIcon={<AssignIcon />} onClick={() => setAssignOpen(true)}>
              Assign Staff
            </Button>
            <Button variant="outlined" color="warning" onClick={() => setStatusOpen(true)}>
              Change Status
            </Button>
            {!isResolved && (
              <Button variant="contained" color="success" startIcon={<CheckCircleIcon />} onClick={() => setResolveOpen(true)}>
                Mark Resolved
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {success && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column: Complaint Overview & Images */}
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Main Content Card */}
          <Paper sx={{ p: 3, borderRadius: 3, mb: 3, border: "1px solid #e2e8f0" }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
              {complaint.title}
            </Typography>
            <Typography variant="body1" sx={{ color: "#334155", lineHeight: 1.7, mb: 3, whiteSpace: "pre-wrap" }}>
              {complaint.description}
            </Typography>

            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  Category
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a" }}>
                  {complaint.categoryName}
                </Typography>
              </Grid>

              <Grid size={{ xs: 6, sm: 3 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  Room Number
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "#10b981" }}>
                  Room {complaint.roomNumber}
                </Typography>
              </Grid>

              <Grid size={{ xs: 6, sm: 3 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  Visit Preference
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {complaint.preferredVisitTime || "Anytime"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 6, sm: 3 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  Assigned Technician
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "#3b82f6" }}>
                  {complaint.assignedTo || "Unassigned"}
                </Typography>
              </Grid>
            </Grid>
          </Paper>

          {/* Submission & Resolution Photos */}
          {complaint.images && complaint.images.length > 0 && (
            <Paper sx={{ p: 3, borderRadius: 3, mb: 3, border: "1px solid #e2e8f0" }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
                <ImageIcon /> Attached Images ({complaint.images.length})
              </Typography>
              <Grid container spacing={2}>
                {complaint.images.map((img: any) => (
                  <Grid size={{ xs: 6, sm: 4 }} key={img.id}>
                    <Box
                      sx={{
                        borderRadius: 2,
                        overflow: "hidden",
                        border: "1px solid #cbd5e1",
                        height: 140,
                        position: "relative",
                      }}
                    >
                      <img src={img.imageUrl} alt="attached" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <Chip
                        label={img.type}
                        size="small"
                        sx={{ position: "absolute", bottom: 4, left: 4, fontSize: 10, background: "rgba(0,0,0,0.7)", color: "#fff" }}
                      />
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          )}

          {/* Resolution & Internal Notes Card */}
          {(complaint.resolutionNotes || complaint.internalNotes) && (
            <Paper sx={{ p: 3, borderRadius: 3, mb: 3, border: "1px solid #e2e8f0", background: "#f8fafc" }}>
              {complaint.resolutionNotes && (
                <Box sx={{ mb: complaint.internalNotes ? 2 : 0 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#047857" }}>
                    ✅ Resolution Remarks:
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#1e293b", mt: 0.5 }}>
                    {complaint.resolutionNotes}
                  </Typography>
                </Box>
              )}

              {complaint.internalNotes && (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#b45309" }}>
                    📝 Internal Staff Notes:
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#1e293b", mt: 0.5 }}>
                    {complaint.internalNotes}
                  </Typography>
                </Box>
              )}
            </Paper>
          )}

          {/* AUDIT ACTIVITY TIMELINE */}
          <Paper sx={{ p: 3, borderRadius: 3, border: "1px solid #e2e8f0" }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, display: "flex", alignItems: "center", gap: 1 }}>
              <TimelineIcon /> Ticket Activity & Audit Timeline
            </Typography>

            <Box sx={{ pl: 2, borderLeft: "2px solid #cbd5e1", spaceY: 3 }}>
              {complaint.timeline && complaint.timeline.map((item: any) => (
                <Box key={item.id} sx={{ mb: 3, position: "relative" }}>
                  <Box
                    sx={{
                      position: "absolute",
                      left: -23,
                      top: 2,
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      background: "#3b82f6",
                      border: "2px solid #fff",
                    }}
                  />
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#0f172a" }}>
                    {item.action}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    By: <strong>{item.createdBy}</strong> | {new Date(item.createdAt).toLocaleString()}
                  </Typography>
                  {item.remarks && (
                    <Typography variant="body2" sx={{ color: "#475569", mt: 0.5, bg: "#f1f5f9", p: 1, borderRadius: 1.5 }}>
                      {item.remarks}
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Right Column: Resident Info & Quick Actions */}
        <Grid size={{ xs: 12, md: 4 }}>
          {/* Location & Resident Details Card */}
          <Paper sx={{ p: 3, borderRadius: 3, mb: 3, border: "1px solid #e2e8f0" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2 }}>
              Location & Resident Info
            </Typography>

            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                Property
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {complaint.pg?.name}
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                Room / Floor / Building
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                Room {complaint.roomNumber} {complaint.floor && `(${complaint.floor})`} {complaint.building && `[${complaint.building}]`}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                Resident Name
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 800, color: "#0f172a" }}>
                {complaint.residentName || "Anonymous Resident"}
              </Typography>
            </Box>

            {complaint.mobileNumber ? (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                  Mobile Number
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, mb: 1 }}>
                  {complaint.mobileNumber}
                </Typography>

                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<PhoneIcon />}
                    href={`tel:${complaint.mobileNumber}`}
                  >
                    Call
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    color="success"
                    startIcon={<WhatsAppIcon />}
                    href={`https://wa.me/${complaint.mobileNumber.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                  >
                    WhatsApp
                  </Button>
                </Box>
              </Box>
            ) : (
              <Typography variant="caption" color="text.secondary">
                No phone number provided
              </Typography>
            )}
          </Paper>

          {/* Quick Staff Note Action */}
          <Paper sx={{ p: 3, borderRadius: 3, border: "1px solid #e2e8f0" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
              Internal Staff Note
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
              Add a private note visible only to administrators & staff.
            </Typography>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<EditIcon />}
              onClick={() => setNoteOpen(true)}
            >
              Add Internal Note
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* Change Status Dialog */}
      <Dialog open={statusOpen} onClose={() => setStatusOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Change Ticket Status</DialogTitle>
        <form onSubmit={handleUpdateStatus}>
          <DialogContent>
            <TextField
              select
              label="Select Status"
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
              label="Audit Remarks / Reason"
              fullWidth
              multiline
              rows={3}
              placeholder="e.g. Technician dispatched or Waiting for spare parts"
              value={statusRemarks}
              onChange={(e) => setStatusRemarks(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setStatusOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={updating}>
              Update Status
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Assign Tech Dialog */}
      <Dialog open={assignOpen} onClose={() => setAssignOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Assign Technician / Caretaker</DialogTitle>
        <form onSubmit={handleAssignTech}>
          <DialogContent>
            <TextField
              label="Technician / Staff Name"
              placeholder="e.g. Kailash (Electrician) or Suresh (Cleaner)"
              fullWidth
              required
              value={assignedToName}
              onChange={(e) => setAssignedToName(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setAssignOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={updating}>
              Confirm Assignment
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Internal Note Dialog */}
      <Dialog open={noteOpen} onClose={() => setNoteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Add Internal Staff Note</DialogTitle>
        <form onSubmit={handleAddInternalNote}>
          <DialogContent>
            <TextField
              label="Internal Note"
              placeholder="e.g. Resident requested morning visit only"
              fullWidth
              required
              multiline
              rows={3}
              value={internalNoteText}
              onChange={(e) => setInternalNoteText(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setNoteOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={updating}>
              Add Note
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Resolve Dialog */}
      <Dialog open={resolveOpen} onClose={() => setResolveOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Mark Complaint as Resolved</DialogTitle>
        <form onSubmit={handleMarkResolved}>
          <DialogContent>
            <TextField
              label="Resolution Notes *"
              placeholder="Describe work completed to resolve this complaint..."
              fullWidth
              required
              multiline
              rows={3}
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              sx={{ mb: 2 }}
            />

            <TextField
              label="Resolution Photo URL (Optional)"
              placeholder="Paste photo URL showing completed work"
              fullWidth
              value={resolutionImageUrl}
              onChange={(e) => setResolutionImageUrl(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setResolveOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" color="success" disabled={updating}>
              Confirm Resolution
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
