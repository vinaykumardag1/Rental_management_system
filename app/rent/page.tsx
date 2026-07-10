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
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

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

  const handleSendReminder = async (rent: any) => {
    if (!activePg?.id) return;
    setRemindLoading(rent.id);
    setError(null);
    setSuccess(null);
    try {
      const response = await api.post(`/pg/${activePg.id}/rent/${rent.id}/remind`);
      setSuccess(response.data.message || "Rent reminder email sent successfully.");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to send rent reminder email.");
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
    const upiId = "stayhub@ybl"; // Replace with owner's registered UPI ID in production settings
    const payeeName = "StayHub CRM PG";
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
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Rent Ledger
        </Typography>
        {isManagement && (
          <Button variant="contained" color="primary" startIcon={<GenerateIcon />} onClick={handleOpenGen}>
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
        <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Tenant</TableCell>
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
                      {!isPaid && (
                        <Box sx={{ display: "inline-flex", gap: 1 }}>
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
                                onClick={() => handleSendReminder(rent)}
                                disabled={remindLoading === rent.id}
                              >
                                {remindLoading === rent.id ? "Sending..." : "Remind"}
                              </Button>
                            </>
                          )}
                        </Box>
                      )}
                      {isPaid && (
                        <Chip label="Invoice Ready" color="success" size="small" variant="outlined" />
                      )}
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
    </DashboardLayout>
  );
}
