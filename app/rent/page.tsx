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
  Menu,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Chip,
} from "@mui/material";
import {
  AddCircleOutlined as GenerateIcon,
  Payment as PaymentIcon,
  QrCode2 as QrIcon,
  NotificationsActive as AlertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";
import { IconButton } from "@mui/material";

export default function RentPage() {
  const { activePg, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [rents, setRents] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Batch Generation State
  const [genOpen, setGenOpen] = useState(false);
  const [genMonth, setGenMonth] = useState(new Date().getMonth() + 1);
  const [genYear, setGenYear] = useState(new Date().getFullYear());
  const [genSubmitting, setGenSubmitting] = useState(false);

  // Payment Recording State
  const [payOpen, setPayOpen] = useState(false);
  const [selectedRent, setSelectedRent] = useState<any>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("UPI");
  const [payRefId, setPayRefId] = useState("");
  const [paySubmitting, setPaySubmitting] = useState(false);

  // QR Payment State
  const [qrOpen, setQrOpen] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [remindLoading, setRemindLoading] = useState<string | null>(null);

  // Remind Menu State
  const [remindAnchorEl, setRemindAnchorEl] = useState<null | HTMLElement>(null);
  const [activeRemindRent, setActiveRemindRent] = useState<any>(null);

  // Rent Editing State
  const [editOpen, setEditOpen] = useState(false);
  const [editingRent, setEditingRent] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    rentAmount: "",
    foodAmount: "",
    electricityAmount: "",
    waterAmount: "",
    laundryAmount: "",
    maintenanceAmount: "",
    parkingAmount: "",
    lateFee: "",
    prevBalance: "",
    status: "UNPAID",
    dueDate: "",
  });
  const [editSubmitting, setEditSubmitting] = useState(false);

  const handleOpenEditRent = (rent: any) => {
    setEditingRent(rent);
    setEditForm({
      rentAmount: rent.rentAmount.toString(),
      foodAmount: rent.foodAmount.toString(),
      electricityAmount: rent.electricityAmount.toString(),
      waterAmount: rent.waterAmount.toString(),
      laundryAmount: rent.laundryAmount.toString(),
      maintenanceAmount: rent.maintenanceAmount.toString(),
      parkingAmount: rent.parkingAmount.toString(),
      lateFee: rent.lateFee.toString(),
      prevBalance: rent.prevBalance.toString(),
      status: rent.status,
      dueDate: new Date(rent.dueDate).toISOString().substring(0, 10),
    });
    setEditOpen(true);
  };

  const handleCloseEdit = () => {
    setEditOpen(false);
    setEditingRent(null);
  };

  const handleEditRentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRent) return;
    setEditSubmitting(true);
    setError(null);
    setSuccess(null);

    const payload = {
      rentAmount: Number(editForm.rentAmount),
      foodAmount: Number(editForm.foodAmount),
      electricityAmount: Number(editForm.electricityAmount),
      waterAmount: Number(editForm.waterAmount),
      laundryAmount: Number(editForm.laundryAmount),
      maintenanceAmount: Number(editForm.maintenanceAmount),
      parkingAmount: Number(editForm.parkingAmount),
      lateFee: Number(editForm.lateFee),
      prevBalance: Number(editForm.prevBalance),
      status: editForm.status as "PAID" | "UNPAID" | "PARTIAL",
      dueDate: editForm.dueDate,
    };

    try {
      await api.put(`/pg/${editingRent.pgId}/rent/${editingRent.id}`, payload);
      setSuccess("Rent details updated successfully.");
      handleCloseEdit();
      fetchRents();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to update rent details.");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteRent = async (rent: any) => {
    if (!window.confirm(`Are you sure you want to delete the rent record for "${rent.tenant?.name}"?`)) {
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await api.delete(`/pg/${rent.pgId}/rent/${rent.id}`);
      setSuccess("Rent record deleted successfully.");
      fetchRents();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to delete rent record.");
    }
  };

  const fetchRents = async () => {
    if (!activePg?.id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/pg/${activePg.id}/rent`);
      setRents(response.data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load rent ledgers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRents();
  }, [activePg?.id]);

  const handleOpenRemindMenu = (event: React.MouseEvent<HTMLButtonElement>, rent: any) => {
    setRemindAnchorEl(event.currentTarget);
    setActiveRemindRent(rent);
  };

  const handleCloseRemindMenu = () => {
    setRemindAnchorEl(null);
    setActiveRemindRent(null);
  };

  const handleSendReminder = async (type: "email" | "whatsapp" | "both") => {
    if (!activePg?.id || !activeRemindRent) return;
    const rentId = activeRemindRent.id;
    handleCloseRemindMenu();
    setRemindLoading(rentId);
    setError(null);
    setSuccess(null);
    try {
      const response = await api.post(`/pg/${activePg.id}/rent/${rentId}/remind`, { type });
      setSuccess(response.data.message || "Rent reminder sent successfully.");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to send rent reminder.");
    } finally {
      setRemindLoading(null);
    }
  };

  const handleOpenGen = () => setGenOpen(true);
  const handleCloseGen = () => setGenOpen(false);

  const handleBatchGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id) return;
    setGenSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await api.post(`/pg/${activePg.id}/rent`, {
        month: genMonth,
        year: genYear,
      });
      setSuccess(response.data.message);
      handleCloseGen();
      fetchRents();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to batch generate rents.");
    } finally {
      setGenSubmitting(false);
    }
  };

  const handleOpenPay = (rent: any) => {
    setSelectedRent(rent);
    setPayAmount(rent.totalAmount.toString());
    setPayOpen(true);
  };

  const handleClosePay = () => {
    setPayOpen(false);
    setSelectedRent(null);
    setPayAmount("");
    setPayRefId("");
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id || !selectedRent) return;
    setPaySubmitting(true);
    setError(null);

    try {
      await api.post(`/pg/${activePg.id}/rent/${selectedRent.id}/payment`, {
        amount: Number(payAmount),
        method: payMethod,
        referenceId: payRefId,
      });
      handleClosePay();
      fetchRents();
      setSuccess("Payment successfully recorded.");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to record payment.");
    } finally {
      setPaySubmitting(false);
    }
  };

  const handleOpenQr = (rent: any) => {
    setSelectedRent(rent);
    
    // Build standard Indian UPI payment deep-link
    // upi://pay?pa=UPILinkMerchant&pn=MerchantName&am=Amount&cu=INR&tn=Note
    const upiIdSetting = rent.pg?.settings?.find((s: any) => s.key === "UPI_ID")?.value;
    const payeeNameSetting = rent.pg?.settings?.find((s: any) => s.key === "UPI_PAYEE_NAME")?.value;

    const upiId = upiIdSetting;
    const payeeName = payeeNameSetting || rent.pg?.name || "RentPGMS PG";
    const note = `Rent-Room-${rent.bed?.room?.number}-${rent.month}-${rent.year}`;
    const amount = rent.totalAmount.toString();

    const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;
    
    // Generate static QR code image URL using standard API
    const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiLink)}`;
    setQrCodeUrl(qrApi);
    setQrOpen(true);
  };

  const handleCloseQr = () => {
    setQrOpen(false);
    setSelectedRent(null);
    setQrCodeUrl(null);
  };

  const getMonthName = (monthNum: number) => {
    return new Date(2026, monthNum - 1, 1).toLocaleString("default", { month: "long" });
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

  const isManagement = user?.role === "PG_OWNER" || user?.role === "MANAGER";

  return (
    <DashboardLayout>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" }, gap: 2, mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Rent Ledger
        </Typography>
        {isManagement && (
          <Button variant="contained" color="primary" startIcon={<GenerateIcon />} onClick={handleOpenGen} disabled={activePg?.id === "all"} size="small">
            Generate Monthly Rent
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
      ) : rents.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 10 }}>
          <Typography color="text.secondary">No rent ledgers generated for this property yet.</Typography>
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3, overflowX: "auto" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Tenant</TableCell>
                {activePg?.id === "all" && <TableCell>Property</TableCell>}
                <TableCell>Room/Bed</TableCell>
                <TableCell>Bill Month</TableCell>
                <TableCell>Total Bill</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rents.map((rent) => {
                const isPaid = rent.status === "PAID";
                return (
                  <TableRow key={rent.id}>
                    <TableCell sx={{ fontWeight: 600 }}>{rent.tenant?.name}</TableCell>
                    {activePg?.id === "all" && <TableCell>{rent.pg?.name || "N/A"}</TableCell>}
                    <TableCell>
                      {rent.bed ? `${rent.bed.room.number} - ${rent.bed.number}` : "N/A"}
                    </TableCell>
                    <TableCell>
                      {getMonthName(rent.month)} {rent.year}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>₹{rent.totalAmount}</TableCell>
                    <TableCell>
                      <Chip
                        label={rent.status}
                        size="small"
                        color={isPaid ? "success" : rent.status === "PARTIAL" ? "warning" : "error"}
                        sx={{ fontWeight: 600, textTransform: "uppercase", fontSize: "0.75rem" }}
                      />
                    </TableCell>
                    <TableCell>{new Date(rent.dueDate).toLocaleDateString()}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "inline-flex", gap: 1, alignItems: "center" }}>
                        {!isPaid && (
                          <>
                            <Button
                              variant="outlined"
                              color="primary"
                              size="small"
                              startIcon={<QrIcon />}
                              onClick={() => handleOpenQr(rent)}
                            >
                              Scan QR
                            </Button>
                            {isManagement && (
                              <>
                                <Button
                                  variant="contained"
                                  color="success"
                                  size="small"
                                  startIcon={<PaymentIcon />}
                                  onClick={() => handleOpenPay(rent)}
                                >
                                  Collect Cash
                                </Button>
                                <Button
                                  variant="contained"
                                  color="info"
                                  size="small"
                                  startIcon={<AlertIcon />}
                                  onClick={(e) => handleOpenRemindMenu(e, rent)}
                                  disabled={remindLoading === rent.id}
                                >
                                  {remindLoading === rent.id ? "Sending..." : "Remind"}
                                </Button>
                              </>
                            )}
                          </>
                        )}
                        {isPaid && (
                          <Chip label="Invoice Ready" color="success" size="small" variant="outlined" />
                        )}
                        {isManagement && (
                          <>
                            <IconButton
                              color="warning"
                              size="small"
                              onClick={() => handleOpenEditRent(rent)}
                              title="Edit Bill Details"
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => handleDeleteRent(rent)}
                              title="Delete Bill"
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Batch Generator Dialog */}
      <Dialog open={genOpen} onClose={handleCloseGen} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Batch Generate Rent</DialogTitle>
        <form onSubmit={handleBatchGenerate}>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Automatically generate rent ledger entries for all active residents based on their allocated beds.
            </Typography>

            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  select
                  label="Select Month"
                  fullWidth
                  value={genMonth}
                  onChange={(e) => setGenMonth(Number(e.target.value))}
                  required
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <MenuItem key={i + 1} value={i + 1}>
                      {getMonthName(i + 1)}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Year"
                  type="number"
                  fullWidth
                  value={genYear}
                  onChange={(e) => setGenYear(Number(e.target.value))}
                  required
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseGen}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={genSubmitting}>
              {genSubmitting ? "Generating..." : "Generate Rents"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Record Payment Dialog */}
      <Dialog open={payOpen} onClose={handleClosePay} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Record Cash Collection</DialogTitle>
        <form onSubmit={handleRecordPayment}>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Manually log offline cash/cheque payments received from <strong>{selectedRent?.tenant?.name}</strong>.
            </Typography>

            <TextField
              label="Amount Paid (₹)"
              type="number"
              fullWidth
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              required
              sx={{ mb: 2 }}
            />

            <TextField
              select
              label="Payment Method"
              fullWidth
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              required
              sx={{ mb: 2 }}
            >
              <MenuItem value="CASH">CASH</MenuItem>
              <MenuItem value="BANK_TRANSFER">BANK TRANSFER</MenuItem>
              <MenuItem value="ONLINE">ONLINE PAYMENT</MenuItem>
            </TextField>

            <TextField
              label="Transaction / Reference ID (Optional)"
              fullWidth
              value={payRefId}
              onChange={(e) => setPayRefId(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClosePay}>Cancel</Button>
            <Button type="submit" variant="contained" color="success" disabled={paySubmitting}>
              {paySubmitting ? "Logging..." : "Confirm Payment"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* UPI Scan-to-Pay Dialog */}
      <Dialog open={qrOpen} onClose={handleCloseQr} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, textAlign: "center" }}>UPI Scan & Pay</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            Amount: ₹{selectedRent?.totalAmount}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", mb: 3 }}>
            Scan the QR below with Google Pay, PhonePe, Paytm, or any BHIM UPI app to initiate payment.
          </Typography>

          {qrCodeUrl ? (
            <Box
              component="img"
              src={qrCodeUrl}
              alt="UPI QR Code"
              sx={{
                width: 250,
                height: 250,
                border: "1px solid #e2e8f0",
                borderRadius: 3,
                boxShadow: 2,
                p: 1.5,
                mb: 3,
              }}
            />
          ) : (
            <CircularProgress />
          )}

          <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <AlertIcon fontSize="small" color="primary" /> Once transferred, notify management to verify reference ID.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, justifyContent: "center" }}>
          <Button onClick={handleCloseQr} variant="contained" color="primary">
            Done
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Rent Dialog */}
      <Dialog open={editOpen} onClose={handleCloseEdit} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Edit Rent Ledger Details</DialogTitle>
        <form onSubmit={handleEditRentSubmit}>
          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Rent Amount (₹)"
                  type="number"
                  fullWidth
                  value={editForm.rentAmount}
                  onChange={(e) => setEditForm({ ...editForm, rentAmount: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Food Charges (₹)"
                  type="number"
                  fullWidth
                  value={editForm.foodAmount}
                  onChange={(e) => setEditForm({ ...editForm, foodAmount: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Electricity Bill (₹)"
                  type="number"
                  fullWidth
                  value={editForm.electricityAmount}
                  onChange={(e) => setEditForm({ ...editForm, electricityAmount: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Water Bill (₹)"
                  type="number"
                  fullWidth
                  value={editForm.waterAmount}
                  onChange={(e) => setEditForm({ ...editForm, waterAmount: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Maintenance (₹)"
                  type="number"
                  fullWidth
                  value={editForm.maintenanceAmount}
                  onChange={(e) => setEditForm({ ...editForm, maintenanceAmount: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Laundry (₹)"
                  type="number"
                  fullWidth
                  value={editForm.laundryAmount}
                  onChange={(e) => setEditForm({ ...editForm, laundryAmount: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Parking (₹)"
                  type="number"
                  fullWidth
                  value={editForm.parkingAmount}
                  onChange={(e) => setEditForm({ ...editForm, parkingAmount: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Late Fee (₹)"
                  type="number"
                  fullWidth
                  value={editForm.lateFee}
                  onChange={(e) => setEditForm({ ...editForm, lateFee: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Previous Balance (₹)"
                  type="number"
                  fullWidth
                  value={editForm.prevBalance}
                  onChange={(e) => setEditForm({ ...editForm, prevBalance: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Due Date"
                  type="date"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={editForm.dueDate}
                  onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  select
                  label="Status"
                  fullWidth
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  required
                >
                  <MenuItem value="PAID">PAID</MenuItem>
                  <MenuItem value="PARTIAL">PARTIAL</MenuItem>
                  <MenuItem value="UNPAID">UNPAID</MenuItem>
                </TextField>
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

      <Menu
        anchorEl={remindAnchorEl}
        open={Boolean(remindAnchorEl)}
        onClose={handleCloseRemindMenu}
      >
        <MenuItem onClick={() => handleSendReminder("both")}>Remind via Email & WhatsApp</MenuItem>
        <MenuItem onClick={() => handleSendReminder("email")}>Remind via Email Only</MenuItem>
        <MenuItem onClick={() => handleSendReminder("whatsapp")}>Remind via WhatsApp Only</MenuItem>
      </Menu>
    </DashboardLayout>
  );
}
