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
  History as HistoryIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  CheckCircle as CheckCircleIcon,
  Info as InfoIcon,
  AttachFile as AttachFileIcon,
  AutoAwesome as AiIcon,
  Description as DocIcon,
  PictureAsPdf as PdfIcon,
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
  const [payDate, setPayDate] = useState(new Date().toISOString().substring(0, 10));
  const [payMethod, setPayMethod] = useState("CASH");
  const [payStatus, setPayStatus] = useState("COMPLETED");
  const [payRefId, setPayRefId] = useState("");
  const [payNotes, setPayNotes] = useState("");
  const [payAttachment, setPayAttachment] = useState<File | null>(null);
  const [payAttachmentUrl, setPayAttachmentUrl] = useState("");
  const [chequeNumber, setChequeNumber] = useState("");
  const [chequeBank, setChequeBank] = useState("");
  const [chequeDate, setChequeDate] = useState("");
  const [paySubmitting, setPaySubmitting] = useState(false);

  // Success / Receipt State
  const [successReceipt, setSuccessReceipt] = useState<any>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  // Payment History Drawer/Modal State
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyRent, setHistoryRent] = useState<any>(null);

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

  const handleSendReminder = async (type: "email" | "whatsapp" | "both" | "ai_whatsapp") => {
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
    const remaining = rent.remainingBalance !== undefined ? rent.remainingBalance.toString() : rent.totalAmount.toString();
    setPayAmount(remaining);
    setPayDate(new Date().toISOString().substring(0, 10));
    setPayMethod("CASH");
    setPayStatus("COMPLETED");
    setPayRefId("");
    setPayNotes("");
    setPayAttachment(null);
    setPayAttachmentUrl("");
    setChequeNumber("");
    setChequeBank("");
    setChequeDate("");
    setPayOpen(true);
  };

  const handleClosePay = () => {
    setPayOpen(false);
    setSelectedRent(null);
    setPayAmount("");
    setPayRefId("");
    setPayNotes("");
    setPayAttachment(null);
    setPayAttachmentUrl("");
    setChequeNumber("");
    setChequeBank("");
    setChequeDate("");
  };

  const handleOpenHistory = (rent: any) => {
    setHistoryRent(rent);
    setHistoryOpen(true);
  };

  const handleCloseHistory = () => {
    setHistoryRent(null);
    setHistoryOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPayAttachment(file);
      setPayAttachmentUrl(URL.createObjectURL(file));
    }
  };

  const handlePrintReceipt = (receipt: any) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    
    const receiptHtml = `
      <html>
      <head>
        <title>Receipt - ${receipt.receiptNumber}</title>
        <style>
          body { font-family: 'Inter', sans-serif; color: #1e293b; padding: 40px; line-height: 1.5; }
          .receipt-container { max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; padding: 30px; border-radius: 12px; }
          .header { text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 25px; }
          .title { font-size: 24px; font-weight: 800; color: #1e3a8a; margin: 0; }
          .subtitle { font-size: 14px; color: #64748b; margin-top: 5px; }
          .section { display: flex; justify-content: space-between; margin-bottom: 12px; }
          .label { font-weight: 600; color: #475569; }
          .value { color: #0f172a; text-align: right; }
          .amount { font-size: 20px; font-weight: 800; color: #10b981; }
          .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="header">
            <div class="title">${receipt.rent?.pg?.name || 'StayHub CRM'}</div>
            <div class="subtitle">Official Payment Receipt</div>
          </div>
          <div class="section">
            <span class="label">Receipt Number</span>
            <span class="value" style="font-family: monospace; font-weight: bold;">${receipt.receiptNumber}</span>
          </div>
          <div class="section">
            <span class="label">Date</span>
            <span class="value">${new Date(receipt.createdAt).toLocaleString()}</span>
          </div>
          <hr style="border: 0; border-top: 1px dashed #cbd5e1; margin: 20px 0;" />
          <div class="section">
            <span class="label">Tenant Name</span>
            <span class="value">${receipt.rent?.tenant?.name}</span>
          </div>
          <div class="section">
            <span class="label">Room / Bed</span>
            <span class="value">Room ${receipt.rent?.bed?.room?.number || 'N/A'}, Bed ${receipt.rent?.bed?.number || 'N/A'}</span>
          </div>
          <div class="section">
            <span class="label">Rent Period</span>
            <span class="value">${getMonthName(receipt.rent?.month)} ${receipt.rent?.year}</span>
          </div>
          <hr style="border: 0; border-top: 1px dashed #cbd5e1; margin: 20px 0;" />
          <div class="section">
            <span class="label">Payment Method</span>
            <span class="value">${receipt.method}</span>
          </div>
          ${receipt.referenceId ? `
          <div class="section">
            <span class="label">Transaction/Ref ID</span>
            <span class="value">${receipt.referenceId}</span>
          </div>` : ''}
          ${receipt.chequeNumber ? `
          <div class="section">
            <span class="label">Cheque Details</span>
            <span class="value">${receipt.bankName} - ${receipt.chequeNumber} (${new Date(receipt.chequeDate).toLocaleDateString()})</span>
          </div>` : ''}
          <div class="section">
            <span class="label">Payment Status</span>
            <span class="value" style="font-weight: bold; color: #10b981;">${receipt.status}</span>
          </div>
          <div class="section">
            <span class="label">Collected By</span>
            <span class="value">${receipt.collectedByName || 'Property Manager'}</span>
          </div>
          <hr style="border: 0; border-top: 1px dashed #cbd5e1; margin: 20px 0;" />
          <div class="section">
            <span class="label" style="font-size: 18px; display: flex; align-items: center;">Amount Paid</span>
            <span class="value amount">₹${Number(receipt.amount).toLocaleString()}</span>
          </div>
          <div class="section">
            <span class="label">Outstanding Rent Balance</span>
            <span class="value" style="font-weight: 700; color: #ef4444;">₹${Number(receipt.rent?.remainingBalance || 0).toLocaleString()}</span>
          </div>
          <div class="footer">
            <p>Thank you for your payment!</p>
            <p>This is a computer-generated receipt and requires no physical signature.</p>
          </div>
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;
    printWindow.document.write(receiptHtml);
    printWindow.document.close();
  };

  const handleShareWhatsApp = (receipt: any) => {
    const message = `Dear ${receipt.rent?.tenant?.name}, we have received your payment of ₹${Number(receipt.amount).toLocaleString()} via ${receipt.method} for room rent on ${getMonthName(receipt.rent?.month)} ${receipt.rent?.year}. Receipt No: ${receipt.receiptNumber}. Remaining Balance: ₹${Number(receipt.rent?.remainingBalance || 0).toLocaleString()}. Thank you!`;
    const url = `https://wa.me/${receipt.rent?.tenant?.phone || ''}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  const handleShareEmail = (receipt: any) => {
    const subject = `Payment Receipt - ${receipt.receiptNumber}`;
    const body = `Dear ${receipt.rent?.tenant?.name},\n\nWe have successfully recorded your payment of ₹${Number(receipt.amount).toLocaleString()} via ${receipt.method} for your rent on ${getMonthName(receipt.rent?.month)} ${receipt.rent?.year}.\n\nReceipt Number: ${receipt.receiptNumber}\nRemaining Balance: ₹${Number(receipt.rent?.remainingBalance || 0).toLocaleString()}\n\nThank you,\nStayHub Management`;
    const url = `mailto:${receipt.rent?.tenant?.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(url, "_blank");
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id || !selectedRent) return;
    
    const amountVal = Number(payAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      setError("Payment amount must be greater than zero.");
      return;
    }

    const remaining = Number(selectedRent.remainingBalance);
    if (amountVal > remaining) {
      setError(`Payment amount cannot exceed the remaining balance of ₹${remaining}.`);
      return;
    }

    if (payMethod !== "CASH" && payMethod !== "CHEQUE") {
      if (!payRefId || payRefId.trim() === "") {
        setError("Transaction ID / Reference ID is required for online/bank payments.");
        return;
      }
    }

    if (payMethod === "CHEQUE") {
      if (!chequeNumber || chequeNumber.trim() === "") {
        setError("Cheque Number is required.");
        return;
      }
      if (!chequeBank || chequeBank.trim() === "") {
        setError("Bank Name is required.");
        return;
      }
      if (!chequeDate) {
        setError("Cheque Date is required.");
        return;
      }
    }

    setPaySubmitting(true);
    setError(null);
    setSuccess(null);

    // Mock upload URL for attachments
    let finalAttachmentUrl = payAttachmentUrl;
    if (payAttachment) {
      finalAttachmentUrl = `https://res.cloudinary.com/mock/payment_attachment_${Date.now()}_${payAttachment.name}`;
    }

    try {
      const response = await api.post(`/pg/${activePg.id}/rent/${selectedRent.id}/payment`, {
        amount: amountVal,
        method: payMethod,
        status: payStatus,
        referenceId: payRefId || null,
        chequeNumber: chequeNumber || null,
        bankName: chequeBank || null,
        chequeDate: chequeDate || null,
        notes: payNotes || null,
        attachmentUrl: finalAttachmentUrl || null,
      });

      handleClosePay();
      await fetchRents();
      
      // Update success receipt details
      setSuccessReceipt({
        ...response.data.payment,
        rent: response.data.rent || selectedRent,
        collectedByName: user?.name || "System Staff",
      });
      setReceiptOpen(true);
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
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              color="success"
              startIcon={<PdfIcon />}
              onClick={() => window.open(`/reports/all-invoices?pgId=${activePg?.id || ""}`, "_blank")}
              disabled={activePg?.id === "all" || rents.length === 0}
              size="small"
              sx={{ fontWeight: 700 }}
            >
              Download All Invoices (Single PDF)
            </Button>
            <Button variant="contained" color="primary" startIcon={<GenerateIcon />} onClick={handleOpenGen} disabled={activePg?.id === "all"} size="small">
              Generate Monthly Rent
            </Button>
          </Box>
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
                        <Button
                          variant="outlined"
                          color="info"
                          size="small"
                          startIcon={<DocIcon />}
                          onClick={() => window.open(`/invoices/${rent.id}`, "_blank")}
                        >
                          Invoice PDF
                        </Button>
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
                                  Record Payment
                                </Button>
                                <Button
                                  variant="outlined"
                                  color="secondary"
                                  size="small"
                                  startIcon={<HistoryIcon />}
                                  onClick={() => handleOpenHistory(rent)}
                                >
                                  History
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
      <Dialog open={payOpen} onClose={handleClosePay} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Record Payment</DialogTitle>
        <form onSubmit={handleRecordPayment}>
          <DialogContent dividers sx={{ py: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter payment details received from <strong>{selectedRent?.tenant?.name}</strong> for <strong>{selectedRent ? getMonthName(selectedRent.month) : ""} {selectedRent?.year}</strong>.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Amount Paid (₹)"
                  type="number"
                  fullWidth
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Payment Date"
                  type="date"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  required
                />
              </Grid>

              <Grid size={{ xs: 6 }}>
                <TextField
                  select
                  label="Payment Method"
                  fullWidth
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  required
                >
                  <MenuItem value="CASH">CASH</MenuItem>
                  <MenuItem value="UPI">UPI</MenuItem>
                  <MenuItem value="BANK_TRANSFER">BANK TRANSFER</MenuItem>
                  <MenuItem value="NEFT">NEFT</MenuItem>
                  <MenuItem value="RTGS">RTGS</MenuItem>
                  <MenuItem value="IMPS">IMPS</MenuItem>
                  <MenuItem value="CREDIT_CARD">CREDIT CARD</MenuItem>
                  <MenuItem value="DEBIT_CARD">DEBIT CARD</MenuItem>
                  <MenuItem value="CHEQUE">CHEQUE</MenuItem>
                  <MenuItem value="WALLET">WALLET</MenuItem>
                  <MenuItem value="OTHER">OTHER</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 6 }}>
                <TextField
                  select
                  label="Payment Status"
                  fullWidth
                  value={payStatus}
                  onChange={(e) => setPayStatus(e.target.value)}
                  required
                >
                  <MenuItem value="PENDING">PENDING</MenuItem>
                  <MenuItem value="COMPLETED">COMPLETED</MenuItem>
                  <MenuItem value="FAILED">FAILED</MenuItem>
                  <MenuItem value="CANCELLED">CANCELLED</MenuItem>
                  <MenuItem value="REFUNDED">REFUNDED</MenuItem>
                </TextField>
              </Grid>

              {/* Dynamic Transaction ID field */}
              {payMethod !== "CASH" && payMethod !== "CHEQUE" && (
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Transaction / Reference / UTR ID *"
                    fullWidth
                    value={payRefId}
                    onChange={(e) => setPayRefId(e.target.value)}
                    required
                  />
                </Grid>
              )}

              {/* Dynamic Cheque Details */}
              {payMethod === "CHEQUE" && (
                <>
                  <Grid size={{ xs: 6 }}>
                    <TextField
                      label="Cheque Number *"
                      fullWidth
                      value={chequeNumber}
                      onChange={(e) => setChequeNumber(e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <TextField
                      label="Bank Name *"
                      fullWidth
                      value={chequeBank}
                      onChange={(e) => setChequeBank(e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      label="Cheque Date *"
                      type="date"
                      fullWidth
                      slotProps={{ inputLabel: { shrink: true } }}
                      value={chequeDate}
                      onChange={(e) => setChequeDate(e.target.value)}
                      required
                    />
                  </Grid>
                </>
              )}

              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Collected By (Logged-in Staff/User)"
                  fullWidth
                  value={user?.name || "System Owner / Staff"}
                  slotProps={{ input: { readOnly: true } }}
                  disabled
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Notes / Remarks"
                  fullWidth
                  multiline
                  rows={2}
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<AttachFileIcon />}
                  sx={{ textTransform: "none" }}
                >
                  {payAttachment ? payAttachment.name : "Attach Receipt / Proof (Optional)"}
                  <input
                    type="file"
                    hidden
                    accept="image/*,application/pdf"
                    onChange={handleFileChange}
                  />
                </Button>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClosePay}>Cancel</Button>
            <Button type="submit" variant="contained" color="success" disabled={paySubmitting}>
              {paySubmitting ? "Saving..." : "Record Payment"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Payment Success & Receipt Dialog */}
      <Dialog open={receiptOpen} onClose={() => setReceiptOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: "flex", flexDirection: "column", alignItems: "center", pt: 3, pb: 1 }}>
          <CheckCircleIcon color="success" sx={{ fontSize: 60, mb: 1 }} />
          <Typography variant="h5" sx={{ fontWeight: 700, color: "success.main" }}>
            Payment Recorded
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Receipt Generated Successfully
          </Typography>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          <Box sx={{ border: "1px solid #e2e8f0", borderRadius: 3, p: 2.5, bgcolor: "grey.50" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="text.secondary">Receipt Number:</Typography>
              <Typography variant="body2" sx={{ fontFamily: "monospace", fontWeight: 700 }}>
                {successReceipt?.receiptNumber}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="text.secondary">Tenant Name:</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {successReceipt?.rent?.tenant?.name}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="text.secondary">Amount Paid:</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "success.main" }}>
                ₹{Number(successReceipt?.amount || 0).toLocaleString()}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="text.secondary">Method:</Typography>
              <Typography variant="body2" sx={{ textTransform: "uppercase" }}>{successReceipt?.method}</Typography>
            </Box>
            {successReceipt?.referenceId && (
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
                <Typography variant="body2" color="text.secondary">Reference ID:</Typography>
                <Typography variant="body2">{successReceipt.referenceId}</Typography>
              </Box>
            )}
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="text.secondary">Remaining Rent Balance:</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "error.main" }}>
                ₹{Number(successReceipt?.rent?.remainingBalance || 0).toLocaleString()}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="body2" color="text.secondary">Collected By:</Typography>
              <Typography variant="body2">{successReceipt?.collectedByName}</Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<PrintIcon />}
              onClick={() => handlePrintReceipt(successReceipt)}
            >
              Print
            </Button>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<DownloadIcon />}
              onClick={() => handlePrintReceipt(successReceipt)}
            >
              Download PDF
            </Button>
          </Box>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="contained"
              color="success"
              startIcon={<ShareIcon />}
              onClick={() => handleShareWhatsApp(successReceipt)}
            >
              WhatsApp
            </Button>
            <Button
              variant="contained"
              color="info"
              startIcon={<ShareIcon />}
              onClick={() => handleShareEmail(successReceipt)}
            >
              Email
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Payment History Drawer/Modal */}
      <Dialog open={historyOpen} onClose={handleCloseHistory} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          Payment History - {historyRent?.tenant?.name}
          <Typography variant="body2" color="text.secondary">
            Room {historyRent?.bed?.room?.number || "N/A"}, Bed {historyRent?.bed?.number || "N/A"} | Rent Month: {historyRent ? getMonthName(historyRent.month) : ""} {historyRent?.year}
          </Typography>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          {!historyRent?.payments || historyRent.payments.length === 0 ? (
            <Box sx={{ py: 6, textCenter: "center", textAlign: "center" }}>
              <Typography color="text.secondary">No payments have been recorded for this rent sheet yet.</Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Reference ID / Details</TableCell>
                    <TableCell>Collected By</TableCell>
                    <TableCell>Notes</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {historyRent.payments.map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell>{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>₹{Number(p.amount).toLocaleString()}</TableCell>
                      <TableCell sx={{ textTransform: "uppercase" }}>{p.method}</TableCell>
                      <TableCell>
                        <Chip
                          label={p.status}
                          size="small"
                          color={p.status === "COMPLETED" || p.status === "SUCCESS" ? "success" : p.status === "PENDING" ? "warning" : "error"}
                        />
                      </TableCell>
                      <TableCell>
                        {p.referenceId && (
                          <Typography variant="caption" sx={{ fontFamily: "monospace", display: "block" }}>
                            Ref: {p.referenceId}
                          </Typography>
                        )}
                        {p.chequeNumber && (
                          <Typography variant="caption" sx={{ display: "block" }}>
                            Cheque: {p.chequeNumber} ({p.bankName})
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{p.collectedBy?.name || "N/A"}</TableCell>
                      <TableCell sx={{ maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {p.notes || "-"}
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                          <IconButton
                            size="small"
                            color="primary"
                            title="Print Receipt"
                            onClick={() => handlePrintReceipt({
                              ...p,
                              rent: historyRent,
                              collectedByName: p.collectedBy?.name || "Property Manager",
                            })}
                            disabled={p.status !== "COMPLETED" && p.status !== "SUCCESS"}
                          >
                            <PrintIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="success"
                            title="Share on WhatsApp"
                            onClick={() => handleShareWhatsApp({
                              ...p,
                              rent: historyRent,
                            })}
                            disabled={p.status !== "COMPLETED" && p.status !== "SUCCESS"}
                          >
                            <ShareIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseHistory} variant="contained">Close</Button>
        </DialogActions>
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
        <MenuItem onClick={() => handleSendReminder("ai_whatsapp")} sx={{ fontWeight: 600, color: "primary.main" }}>
          <AiIcon fontSize="small" sx={{ mr: 1 }} />
          AI Custom WhatsApp Reminder
        </MenuItem>
        <MenuItem onClick={() => handleSendReminder("both")}>Remind via Email & WhatsApp</MenuItem>
        <MenuItem onClick={() => handleSendReminder("email")}>Remind via Email Only</MenuItem>
        <MenuItem onClick={() => handleSendReminder("whatsapp")}>Remind via WhatsApp Only</MenuItem>
      </Menu>
    </DashboardLayout>
  );
}
