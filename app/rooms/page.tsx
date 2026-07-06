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
  Chip,
  Paper,
  Alert,
  Divider,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Add as AddIcon, MeetingRoom as RoomIcon, Bed as BedIcon, CloudUpload as ImportIcon, FileDownload as ExportIcon, QrCode as QrCodeIcon } from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

export default function RoomsPage() {
  const router = useRouter();
  const { activePg } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [floors, setFloors] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog State
  const [open, setOpen] = useState(false);
  const [floorNumber, setFloorNumber] = useState(1);
  const [roomNumber, setRoomNumber] = useState("");
  const [type, setType] = useState("Double Sharing");
  const [rentAmount, setRentAmount] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [maintenanceAmount, setMaintenanceAmount] = useState("");
  const [bedCount, setBedCount] = useState(2);
  const [submitting, setSubmitting] = useState(false);

  // Room Invite Dialog State
  const [roomInviteOpen, setRoomInviteOpen] = useState(false);
  const [inviteRoom, setInviteRoom] = useState<any>(null);
  const [roomInviteUrl, setRoomInviteUrl] = useState("");

  const fetchRooms = async () => {
    if (!activePg?.id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/pg/${activePg.id}/rooms`);
      setFloors(response.data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch rooms and beds data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [activePg?.id]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setRoomNumber("");
    setRentAmount("");
    setDepositAmount("");
    setMaintenanceAmount("");
    setBedCount(2);
  };

  const handleRoomInvite = async (room: any) => {
    if (!activePg?.id) return;
    try {
      const response = await api.post(`/pg/${activePg.id}/register-link`);
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const finalUrl = `${origin}/register/${response.data.code}?roomId=${room.id}&roomNumber=${room.number}`;
      setRoomInviteUrl(finalUrl);
      setInviteRoom(room);
      setRoomInviteOpen(true);
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate room invite link.");
    }
  };

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await api.post(`/pg/${activePg.id}/rooms`, {
        floorNumber,
        roomNumber,
        type,
        rentAmount: Number(rentAmount),
        depositAmount: Number(depositAmount || 0),
        maintenanceAmount: Number(maintenanceAmount || 0),
        bedCount,
      });
      handleClose();
      fetchRooms(); // refresh

      // Auto open invite for newly created room
      if (response.data) {
        handleRoomInvite(response.data);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to create room.");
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
          Rooms & Beds
        </Typography>
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button variant="outlined" color="primary" startIcon={<ImportIcon />} onClick={() => router.push("/data-hub?tab=rooms")}>
            Import CSV
          </Button>
          <Button variant="outlined" color="secondary" startIcon={<ExportIcon />} onClick={() => router.push("/data-hub?tab=rooms")}>
            Export CSV
          </Button>
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={handleOpen}>
            Add Room
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : floors.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 10 }}>
          <Typography variant="body1" color="text.secondary">
            No rooms added yet. Click &quot;Add Room&quot; to set up your PG rooms configuration.
          </Typography>
        </Box>
      ) : (
        floors.map((floor) => (
          <Paper key={floor.id} sx={{ p: 3, mb: 4, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, color: "text.primary" }}>
              Floor {floor.number}
            </Typography>
            <Grid container spacing={3}>
              {floor.rooms.map((room: any) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={room.id}>
                  <Card sx={{ border: "1px solid #f1f5f9", boxShadow: "none" }}>
                    <CardContent>
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <RoomIcon color="primary" />
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            Room {room.number}
                          </Typography>
                          <Tooltip title="Get Invite Link & QR Code">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleRoomInvite(room)}
                              sx={{ ml: 0.5 }}
                            >
                              <QrCodeIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                        <Chip label={room.type} size="small" variant="outlined" color="primary" />
                      </Box>

                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Rent: <strong>₹{room.rentAmount}</strong>/mo | Deposit: <strong>₹{room.depositAmount}</strong>
                      </Typography>

                      <Divider sx={{ mb: 2 }} />

                      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                        Beds Allocation:
                      </Typography>

                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {room.beds.map((bed: any) => {
                          const isVacant = bed.status === "VACANT";
                          return (
                            <Box
                              key={bed.id}
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                p: 1,
                                borderRadius: 1.5,
                                bgcolor: isVacant ? "#f0fdf4" : "#fef2f2",
                                border: "1px solid",
                                borderColor: isVacant ? "#dcfce7" : "#fee2e2",
                              }}
                            >
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <BedIcon fontSize="small" color={isVacant ? "success" : "error"} />
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {bed.number}
                                </Typography>
                              </Box>
                              <Chip
                                label={isVacant ? "Vacant" : bed.tenant?.name || "Occupied"}
                                size="small"
                                color={isVacant ? "success" : "error"}
                                sx={{ height: 20, fontSize: "0.75rem" }}
                              />
                            </Box>
                          );
                        })}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        ))
      )}

      {/* Add Room Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Add New Room</DialogTitle>
        <form onSubmit={handleAddRoom}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Floor Number"
                  type="number"
                  fullWidth
                  value={floorNumber}
                  onChange={(e) => setFloorNumber(Number(e.target.value))}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Room Number"
                  placeholder="e.g. 101"
                  fullWidth
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  select
                  label="Sharing Type"
                  fullWidth
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  required
                >
                  <MenuItem value="Single Sharing">Single Sharing</MenuItem>
                  <MenuItem value="Double Sharing">Double Sharing</MenuItem>
                  <MenuItem value="Triple Sharing">Triple Sharing</MenuItem>
                  <MenuItem value="Four Sharing">Four Sharing</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Bed Count"
                  type="number"
                  fullWidth
                  value={bedCount}
                  onChange={(e) => setBedCount(Number(e.target.value))}
                  slotProps={{ htmlInput: { min: 1, max: 10 } }}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Monthly Rent (₹)"
                  type="number"
                  fullWidth
                  value={rentAmount}
                  onChange={(e) => setRentAmount(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Security Deposit (₹)"
                  type="number"
                  fullWidth
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Maintenance Rate (₹)"
                  type="number"
                  fullWidth
                  value={maintenanceAmount}
                  onChange={(e) => setMaintenanceAmount(e.target.value)}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? "Creating..." : "Create Room"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {inviteRoom && (
        <QRInviteDialog
          open={roomInviteOpen}
          onClose={() => {
            setRoomInviteOpen(false);
            setInviteRoom(null);
          }}
          inviteUrl={roomInviteUrl}
          roomNumber={inviteRoom.number}
          pgName={activePg?.name}
        />
      )}
    </DashboardLayout>
  );
}
