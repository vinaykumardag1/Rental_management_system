"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import QRInviteDialog from "@/components/QRInviteDialog";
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
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  IconButton,
  Divider,
  FormControl,
} from "@mui/material";
import { Add as AddIcon, AssignmentTurnedIn as ApproveIcon, Link as LinkIcon, ContentCopy as CopyIcon, CloudUpload as ImportIcon, FileDownload as ExportIcon, Visibility as ViewIcon, Edit as EditIcon, Delete as DeleteIcon, CheckCircle as CheckCircleIcon } from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

export default function TenantsPage() {
  const router = useRouter();
  const { activePg } = useAuthStore();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tenants, setTenants] = useState<any[]>([]);
  const [pendingRegistrations, setPendingRegistrations] = useState<any[]>([]);
  const [vacantBeds, setVacantBeds] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Edit Tenant State
  const [editOpen, setEditOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    fatherName: "",
    dob: "",
    gender: "Male",
    address: "",
    emergencyContact: "",
    occupation: "",
    company: "",
    bloodGroup: "",
    vehicleNum: "",
    aadhaarNum: "",
    panNum: "",
    passportNum: "",
    policeVerified: false,
    status: "ACTIVE",
    bedId: "",
  });
  const [editFormBeds, setEditFormBeds] = useState<any[]>([]);
  const [editSubmitting, setEditSubmitting] = useState(false);

  const handleOpenEditTenant = async (tenant: any) => {
    setEditingTenant(tenant);
    setEditForm({
      name: tenant.name || "",
      email: tenant.email || "",
      phone: tenant.phone || "",
      fatherName: tenant.fatherName || "",
      dob: tenant.dob ? new Date(tenant.dob).toISOString().substring(0, 10) : "",
      gender: tenant.gender || "Male",
      address: tenant.address || "",
      emergencyContact: tenant.emergencyContact || "",
      occupation: tenant.occupation || "",
      company: tenant.company || "",
      bloodGroup: tenant.bloodGroup || "",
      vehicleNum: tenant.vehicleNum || "",
      aadhaarNum: tenant.aadhaarNum || "",
      panNum: tenant.panNum || "",
      passportNum: tenant.passportNum || "",
      policeVerified: tenant.policeVerified || false,
      status: tenant.status || "ACTIVE",
      bedId: tenant.bedId || "",
    });

    try {
      const roomsRes = await api.get(`/pg/${tenant.pgId}/rooms`);
      const vacant: any[] = [];
      if (tenant.bed) {
        vacant.push({
          id: tenant.bed.id,
          label: `Current: Room ${tenant.bed.room.number} - Bed ${tenant.bed.number} (${tenant.bed.room.type})`,
        });
      }
      roomsRes.data.forEach((floor: any) => {
        floor.rooms.forEach((room: any) => {
          room.beds.forEach((bed: any) => {
            if (bed.status === "VACANT" && bed.id !== tenant.bedId) {
              vacant.push({
                id: bed.id,
                label: `Room ${room.number} - Bed ${bed.number} (${room.type})`,
              });
            }
          });
        });
      });
      setEditFormBeds(vacant);
    } catch (e) {
      console.error(e);
    }
    setEditOpen(true);
  };

  const handleCloseEdit = () => {
    setEditOpen(false);
    setEditingTenant(null);
  };

  const handleEditTenantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTenant) return;
    setEditSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await api.put(`/pg/${editingTenant.pgId}/tenants/${editingTenant.id}`, {
        ...editForm,
        dob: editForm.dob ? new Date(editForm.dob).toISOString() : null,
        bedId: editForm.bedId || null,
      });
      setSuccess("Tenant profile updated successfully.");
      handleCloseEdit();
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to update tenant details.");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteTenant = async (tenant: any) => {
    if (!window.confirm(`Are you sure you want to delete resident "${tenant.name}"? This will delete their profile and release their bed.`)) {
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await api.delete(`/pg/${tenant.pgId}/tenants/${tenant.id}`);
      setSuccess("Tenant deleted successfully.");
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to delete tenant.");
    }
  };

  // Invite Link Popup State
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

  // Approval Dialog State
  const [approveOpen, setApproveOpen] = useState(false);
  const [selectedReg, setSelectedReg] = useState<any>(null);
  const [selectedBedId, setSelectedBedId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Document Viewer Dialog State
  const [docViewerOpen, setDocViewerOpen] = useState(false);
  const [docViewerTitle, setDocViewerTitle] = useState("");
  const [docViewerData, setDocViewerData] = useState<any>({
    photo: null,
    signature: null,
    aadhaarFront: null,
    aadhaarBack: null,
    name: "",
    date: "",
  });

  const handleOpenDocViewerForReg = (reg: any) => {
    setDocViewerTitle(`Documents - ${reg.tenantDetails?.name} (Pending Approval)`);
    setDocViewerData({
      photo: reg.documents?.photo || null,
      signature: reg.documents?.signature || null,
      aadhaarFront: reg.documents?.aadhaarFront || null,
      aadhaarBack: reg.documents?.aadhaarBack || null,
      name: reg.tenantDetails?.name,
      date: new Date(reg.createdAt).toLocaleDateString(),
      consent: true,
    });
    setDocViewerOpen(true);
  };

  const handleOpenDocViewerForTenant = (tenant: any) => {
    setDocViewerTitle(`Documents - ${tenant.name} (Active Resident)`);
    const docs = tenant.documents || [];
    const getDocUrl = (typeKey: string) => {
      const match = docs.find((d: any) => d.type.toLowerCase() === typeKey.toLowerCase());
      return match ? match.url : null;
    };
    setDocViewerData({
      photo: getDocUrl("photo"),
      signature: getDocUrl("signature"),
      aadhaarFront: getDocUrl("aadhaarFront"),
      aadhaarBack: getDocUrl("aadhaarBack"),
      name: tenant.name,
      date: new Date(tenant.joiningDate).toLocaleDateString(),
      consent: true,
      tenantId: tenant.id,
      pgId: tenant.pgId,
    });
    setDocViewerOpen(true);
  };

  const fetchData = async () => {
    if (!activePg?.id) return;
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Active Tenants
      const tenantsRes = await api.get(`/pg/${activePg.id}/tenants`);
      setTenants(tenantsRes.data);

      // 2. Fetch Pending Registration Inbound Forms
      const regsRes = await api.get(`/pg/${activePg.id}/register-link`);
      setPendingRegistrations(regsRes.data.filter((r: any) => r.status === "PENDING_APPROVAL"));

      // 3. Fetch all Rooms & Floors to filter Vacant Beds
      const roomsRes = await api.get(`/pg/${activePg.id}/rooms`);
      const vacant: any[] = [];
      roomsRes.data.forEach((floor: any) => {
        floor.rooms.forEach((room: any) => {
          room.beds.forEach((bed: any) => {
            if (bed.status === "VACANT") {
              vacant.push({
                id: bed.id,
                roomId: room.id,
                label: `Room ${room.number} - Bed ${bed.number} (${room.type})`,
              });
            }
          });
        });
      });
      setVacantBeds(vacant);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch tenant records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activePg?.id]);

  const handleGenerateLink = async () => {
    if (!activePg?.id) return;
    try {
      const response = await api.post(`/pg/${activePg.id}/register-link`);
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      setInviteUrl(`${origin}/register/${response.data.code}`);
      setInviteOpen(true);
      setCopied(false);
    } catch (err) {
      console.error(err);
      setError("Failed to generate registration link.");
    }
  };

  const handleCopyLink = () => {
    if (inviteUrl) {
      navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
    }
  };

  const handleOpenApprove = (reg: any) => {
    setSelectedReg(reg);
    // Find bed from the same room
    const targetRoomId = reg.tenantDetails?.roomId;
    if (targetRoomId) {
      const matchingBed = vacantBeds.find(b => b.roomId === targetRoomId);
      if (matchingBed) {
        setSelectedBedId(matchingBed.id);
      } else {
        setSelectedBedId("");
      }
    } else {
      setSelectedBedId("");
    }
    setApproveOpen(true);
  };

  const handleCloseApprove = () => {
    setApproveOpen(false);
    setSelectedReg(null);
    setSelectedBedId("");
  };

  const handleProcessApproval = async (status: "APPROVED" | "REJECTED") => {
    if (!activePg?.id || !selectedReg) return;
    setSubmitting(true);
    setError(null);

    try {
      await api.post(`/pg/${activePg.id}/tenants`, {
        registrationId: selectedReg.id,
        bedId: status === "APPROVED" ? selectedBedId : "rejected-placeholder-id", // Rejected doesn't require bed allocation
        status,
      });
      handleCloseApprove();
      fetchData(); // reload
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to process registration.");
    } finally {
      setSubmitting(false);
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
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Tenants Directory
        </Typography>
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button variant="outlined" color="primary" startIcon={<ImportIcon />} onClick={() => router.push("/data-hub?tab=tenants")} disabled={activePg?.id === "all"}>
            Import CSV
          </Button>
          <Button variant="outlined" color="secondary" startIcon={<ExportIcon />} onClick={() => router.push("/data-hub?tab=tenants")} disabled={activePg?.id === "all"}>
            Export CSV
          </Button>
          <Button variant="contained" color="primary" startIcon={<LinkIcon />} onClick={handleGenerateLink} disabled={activePg?.id === "all"}>
            Invite Link
          </Button>
        </Box>
      </Box>

      {success && (
        <Alert severity="success" sx={{ mb: 4, borderRadius: 2 }}>
          {success}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Invite link display wrapper */}
      {inviteUrl && (
        <Alert
          severity="success"
          icon={<LinkIcon />}
          action={
            <Button color="primary" size="small" variant="contained" onClick={() => setInviteOpen(true)} sx={{ borderRadius: 1.5 }}>
              View QR & Link
            </Button>
          }
          sx={{ mb: 4, borderRadius: 2 }}
        >
          Shareable registration link and QR code generated! Click &quot;View QR &amp; Link&quot; to print, download or copy.
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs value={activeTab} onChange={(_, val) => setActiveTab(val)}>
          <Tab label={`Active Residents (${tenants.length})`} sx={{ fontWeight: 600 }} />
          <Tab label={`Pending Applications (${pendingRegistrations.length})`} sx={{ fontWeight: 600 }} />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : activeTab === 0 ? (
        /* ACTIVE TENANTS TABLE */
        tenants.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 10 }}>
            <Typography color="text.secondary">No active residents registered in this property.</Typography>
          </Box>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  {activePg?.id === "all" && <TableCell>Property</TableCell>}
                  <TableCell>Bed Assigned</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Emergency contact</TableCell>
                  <TableCell>Joined Date</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tenants.map((tenant) => (
                  <TableRow key={tenant.id}>
                    <TableCell sx={{ fontWeight: 600 }}>{tenant.name}</TableCell>
                    {activePg?.id === "all" && <TableCell>{tenant.pg?.name || "N/A"}</TableCell>}
                    <TableCell>
                      {tenant.bed ? `${tenant.bed.room.number} - ${tenant.bed.number}` : "Unallocated"}
                    </TableCell>
                    <TableCell>{tenant.phone}</TableCell>
                    <TableCell>{tenant.email}</TableCell>
                    <TableCell>{tenant.emergencyContact}</TableCell>
                    <TableCell>{new Date(tenant.joiningDate).toLocaleDateString()}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                        <Button
                          variant="outlined"
                          color="primary"
                          size="small"
                          startIcon={<ViewIcon />}
                          onClick={() => handleOpenDocViewerForTenant(tenant)}
                        >
                          View Docs
                        </Button>
                        <Button
                          variant="outlined"
                          color="secondary"
                          size="small"
                          startIcon={<ExportIcon />}
                          onClick={() => window.open(`/tenants/${tenant.id}/pdf?pgId=${tenant.pgId}`, "_blank")}
                        >
                          PDF Report
                        </Button>
                        <IconButton
                          color="warning"
                          size="small"
                          onClick={() => handleOpenEditTenant(tenant)}
                          title="Edit Profile"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => handleDeleteTenant(tenant)}
                          title="Delete Resident"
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
        )
      ) : (
        /* PENDING APPLICATIONS LIST */
        pendingRegistrations.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 10 }}>
            <Typography color="text.secondary">No incoming applications awaiting review.</Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {pendingRegistrations.map((reg) => {
              const details = reg.tenantDetails;
              return (
                <Grid size={{ xs: 12 }} key={reg.id}>
                  <Card sx={{ border: "1px solid", borderColor: "divider" }}>
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "flex-start" }, gap: 2, mb: 2 }}>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {details.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Applying from: <strong>{details.address}</strong>
                          </Typography>
                        </Box>
                        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                          <Button
                            variant="outlined"
                            color="primary"
                            startIcon={<ViewIcon />}
                            onClick={() => handleOpenDocViewerForReg(reg)}
                            size="small"
                          >
                            View Docs
                          </Button>
                          <Button
                            variant="contained"
                            color="success"
                            startIcon={<ApproveIcon />}
                            onClick={() => handleOpenApprove(reg)}
                            size="small"
                          >
                            Approve / Allocate
                          </Button>
                        </Box>
                      </Box>
                      <Divider sx={{ mb: 2 }} />
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 6, sm: 3 }}>
                          <Typography variant="caption" color="text.secondary">Phone</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{details.phone}</Typography>
                        </Grid>
                        <Grid size={{ xs: 6, sm: 3 }}>
                          <Typography variant="caption" color="text.secondary">Email</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{details.email}</Typography>
                        </Grid>
                        <Grid size={{ xs: 6, sm: 3 }}>
                          <Typography variant="caption" color="text.secondary">Emergency Contact</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{details.emergencyContact}</Typography>
                        </Grid>
                        <Grid size={{ xs: 6, sm: 3 }}>
                          <Typography variant="caption" color="text.secondary">Aadhaar Number</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{details.aadhaarNum}</Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )
      )}

      {/* Allocation / Approval Modal Dialog */}
      <Dialog open={approveOpen} onClose={handleCloseApprove} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Approve Tenant Allocation</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Reviewing details for <strong>{selectedReg?.tenantDetails?.name}</strong>. Please select a vacant bed in the property to allocate.
          </Typography>

          {selectedReg?.tenantDetails?.roomNumber && (
            <Typography variant="body2" color="primary" sx={{ display: "block", mb: 2, fontWeight: 600 }}>
              💡 Tenant requested Room {selectedReg.tenantDetails.roomNumber}.
              {selectedBedId ? " An available bed has been automatically pre-selected below." : " Unfortunately, no vacant beds are left in this room."}
            </Typography>
          )}

          <FormControl fullWidth sx={{ mb: 3 }}>
            <TextField
              select
              label="Select Available Bed"
              value={selectedBedId}
              onChange={(e) => setSelectedBedId(e.target.value)}
              required
            >
              {vacantBeds.length === 0 ? (
                <MenuItem value="" disabled>No vacant beds available in the PG</MenuItem>
              ) : (
                vacantBeds.map((bed) => (
                  <MenuItem key={bed.id} value={bed.id}>
                    {bed.label}
                  </MenuItem>
                ))
              )}
            </TextField>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseApprove}>Cancel</Button>
          <Button color="error" onClick={() => handleProcessApproval("REJECTED")} disabled={submitting}>
            Reject Request
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={() => handleProcessApproval("APPROVED")}
            disabled={submitting || !selectedBedId}
          >
            Approve & Allocate Bed
          </Button>
        </DialogActions>
      </Dialog>

      {/* Document Viewer Modal Dialog */}
      <Dialog open={docViewerOpen} onClose={() => setDocViewerOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography component="span" variant="h6" sx={{ fontWeight: 700 }}>
            {docViewerTitle}
          </Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            {docViewerData.tenantId && (
              <Button
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<ExportIcon />}
                onClick={() => window.open(`/tenants/${docViewerData.tenantId}/pdf?pgId=${docViewerData.pgId}`, "_blank")}
              >
                Download PDF Profile
              </Button>
            )}
            <Button onClick={() => setDocViewerOpen(false)}>Close</Button>
          </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {/* Profile Photo */}
            <Grid size={{ xs: 12, md: 4 }} sx={{ textAlign: "center" }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, color: "primary.main" }}>
                Profile Photo
              </Typography>
              {docViewerData.photo ? (
                <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 1, display: "inline-block", bgcolor: "background.default" }}>
                  <img
                    src={docViewerData.photo}
                    alt="Tenant Profile"
                    style={{ width: "100%", maxWidth: 180, height: 180, objectFit: "cover", borderRadius: 12 }}
                  />
                </Box>
              ) : (
                <Box sx={{ border: "1px dashed", borderColor: "divider", borderRadius: 3, p: 4, bgcolor: "background.default", minHeight: 180, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Typography variant="body2" color="text.secondary">No Photo Uploaded</Typography>
                </Box>
              )}
            </Grid>

            {/* Terms Consent & Declaration */}
            <Grid size={{ xs: 12, md: 8 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, color: "primary.main" }}>
                Terms Consent & Declaration
              </Typography>
              <Paper variant="outlined" sx={{ p: 2.5, bgcolor: "background.default", borderRadius: 3 }}>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    "I confirm that all details provided in this registration form are accurate and complete. I have read, understood, and agree to the terms and conditions managed by the property owner."
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
                  <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, p: 1.5, bgcolor: "background.paper", flex: 1, minWidth: 200, display: "flex", flexFlow: "column", justifyContent: "center", alignItems: "center", height: 100 }}>
                    <CheckCircleIcon color="success" sx={{ fontSize: 36, mb: 0.5 }} />
                    <Typography variant="body2" sx={{ color: "success.main", fontWeight: 700 }}>
                      Consent Accepted
                    </Typography>
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      Resident Name:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                      {docViewerData.name || "N/A"}
                    </Typography>

                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      Acceptance Date:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {docViewerData.date || "N/A"}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>

            {/* Aadhaar Documents */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 1, mb: 1.5, color: "primary.main" }}>
                Identity Proof Attachments (Aadhaar Card)
              </Typography>
              <Grid container spacing={2}>
                {/* Aadhaar Front */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
                    Aadhaar Front View
                  </Typography>
                  {docViewerData.aadhaarFront ? (
                    <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, overflow: "hidden", bgcolor: "background.default" }}>
                      <img
                        src={docViewerData.aadhaarFront}
                        alt="Aadhaar Front"
                        style={{ width: "100%", height: 180, objectFit: "contain" }}
                      />
                    </Box>
                  ) : (
                    <Box sx={{ border: "1px dashed", borderColor: "divider", borderRadius: 3, p: 3, bgcolor: "background.default", height: 180, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Typography variant="body2" color="text.secondary">No Aadhaar Front Image</Typography>
                    </Box>
                  )}
                </Grid>

                {/* Aadhaar Back */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
                    Aadhaar Back View
                  </Typography>
                  {docViewerData.aadhaarBack ? (
                    <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, overflow: "hidden", bgcolor: "background.default" }}>
                      <img
                        src={docViewerData.aadhaarBack}
                        alt="Aadhaar Back"
                        style={{ width: "100%", height: 180, objectFit: "contain" }}
                      />
                    </Box>
                  ) : (
                    <Box sx={{ border: "1px dashed", borderColor: "divider", borderRadius: 3, p: 3, bgcolor: "background.default", height: 180, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Typography variant="body2" color="text.secondary">No Aadhaar Back Image</Typography>
                    </Box>
                  )}
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>

      {/* Edit Tenant Dialog */}
      <Dialog open={editOpen} onClose={handleCloseEdit} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Edit Tenant Details</DialogTitle>
        <form onSubmit={handleEditTenantSubmit}>
          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Full Name"
                  fullWidth
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Phone"
                  fullWidth
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Father's Name"
                  fullWidth
                  value={editForm.fatherName}
                  onChange={(e) => setEditForm({ ...editForm, fatherName: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="DOB"
                  type="date"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={editForm.dob}
                  onChange={(e) => setEditForm({ ...editForm, dob: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Gender"
                  fullWidth
                  value={editForm.gender}
                  onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Status"
                  fullWidth
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                  <MenuItem value="INACTIVE">INACTIVE</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Bed Assignment"
                  fullWidth
                  value={editForm.bedId}
                  onChange={(e) => setEditForm({ ...editForm, bedId: e.target.value })}
                >
                  <MenuItem value="">Unallocated</MenuItem>
                  {editFormBeds.map((bed) => (
                    <MenuItem key={bed.id} value={bed.id}>
                      {bed.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Aadhaar Number"
                  fullWidth
                  value={editForm.aadhaarNum}
                  onChange={(e) => setEditForm({ ...editForm, aadhaarNum: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="PAN Number"
                  fullWidth
                  value={editForm.panNum}
                  onChange={(e) => setEditForm({ ...editForm, panNum: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Address"
                  fullWidth
                  multiline
                  rows={2}
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Emergency Contact"
                  fullWidth
                  value={editForm.emergencyContact}
                  onChange={(e) => setEditForm({ ...editForm, emergencyContact: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Company Name"
                  fullWidth
                  value={editForm.company}
                  onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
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

      {inviteUrl && (
        <QRInviteDialog
          open={inviteOpen}
          onClose={() => setInviteOpen(false)}
          inviteUrl={inviteUrl}
          pgName={activePg?.name}
        />
      )}
    </DashboardLayout>
  );
}
