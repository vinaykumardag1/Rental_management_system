"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import { Add as AddIcon, AssignmentTurnedIn as ApproveIcon, Link as LinkIcon, ContentCopy as CopyIcon, CloudUpload as ImportIcon, FileDownload as ExportIcon } from "@mui/icons-material";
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

  // Invite Link Popup State
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Approval Dialog State
  const [approveOpen, setApproveOpen] = useState(false);
  const [selectedReg, setSelectedReg] = useState<any>(null);
  const [selectedBedId, setSelectedBedId] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
          <Button variant="outlined" color="primary" startIcon={<ImportIcon />} onClick={() => router.push("/data-hub?tab=tenants")}>
            Import CSV
          </Button>
          <Button variant="outlined" color="secondary" startIcon={<ExportIcon />} onClick={() => router.push("/data-hub?tab=tenants")}>
            Export CSV
          </Button>
          <Button variant="contained" color="primary" startIcon={<LinkIcon />} onClick={handleGenerateLink}>
            Invite Link
          </Button>
        </Box>
      </Box>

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
            <Button color="inherit" size="small" startIcon={<CopyIcon />} onClick={handleCopyLink}>
              {copied ? "Copied" : "Copy"}
            </Button>
          }
          sx={{ mb: 4, borderRadius: 2 }}
        >
          Shareable registration link generated: <strong>{inviteUrl}</strong>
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
                  <TableCell>Bed Assigned</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Emergency contact</TableCell>
                  <TableCell>Joined Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tenants.map((tenant) => (
                  <TableRow key={tenant.id}>
                    <TableCell sx={{ fontWeight: 600 }}>{tenant.name}</TableCell>
                    <TableCell>
                      {tenant.bed ? `${tenant.bed.room.number} - ${tenant.bed.number}` : "Unallocated"}
                    </TableCell>
                    <TableCell>{tenant.phone}</TableCell>
                    <TableCell>{tenant.email}</TableCell>
                    <TableCell>{tenant.emergencyContact}</TableCell>
                    <TableCell>{new Date(tenant.joiningDate).toLocaleDateString()}</TableCell>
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
                  <Card sx={{ border: "1px solid #e2e8f0" }}>
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {details.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Applying from: <strong>{details.address}</strong>
                          </Typography>
                        </Box>
                        <Button
                          variant="contained"
                          color="success"
                          startIcon={<ApproveIcon />}
                          onClick={() => handleOpenApprove(reg)}
                        >
                          Approve / Allocate
                        </Button>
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
    </DashboardLayout>
  );
}
