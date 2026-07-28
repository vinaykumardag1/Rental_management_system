"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  CircularProgress,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  Alert,
} from "@mui/material";
import {
  Print as PrintIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  Home as HomeIcon,
  Person as PersonIcon,
  Description as DocIcon,
  Payment as PaymentIcon,
} from "@mui/icons-material";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/store";

function TenantPdfContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { activePg } = useAuthStore();

  const tenantId = params.tenantId as string;
  const pgId = searchParams.get("pgId") || activePg?.id;

  const [loading, setLoading] = useState(true);
  const [tenant, setTenant] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTenantDetails() {
      if (!tenantId) return;
      if (!pgId || pgId === "all") {
        setError("Please select a specific property context to view this document.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await api.get(`/pg/${pgId}/tenants/${tenantId}`);
        setTenant(res.data);
      } catch (err: any) {
        console.error("Fetch tenant detail for PDF error:", err);
        setError(
          err.response?.data?.error ||
            "Failed to load tenant record. Please verify permissions."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTenantDetails();
  }, [tenantId, pgId]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh", gap: 2 }}>
        <CircularProgress size={30} />
        <Typography variant="body1" color="text.secondary">
          Compiling tenant profile document...
        </Typography>
      </Box>
    );
  }

  if (error || !tenant) {
    return (
      <Box sx={{ p: 4, maxWidth: 600, mx: "auto", mt: 5 }}>
        <Alert severity="error" variant="filled" sx={{ borderRadius: 2 }}>
          {error || "Tenant record not found."}
        </Alert>
        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
          <Button variant="contained" onClick={() => router.back()} startIcon={<CloseIcon />}>
            Go Back
          </Button>
        </Box>
      </Box>
    );
  }

  // Document helper
  const getDocUrl = (typeKey: string) => {
    const docs = tenant.documents || [];
    const match = docs.find((d: any) => d.type.toLowerCase() === typeKey.toLowerCase());
    return match ? match.url : null;
  };

  const photoUrl = getDocUrl("photo");
  const signatureUrl = getDocUrl("signature");
  const aadhaarFrontUrl = getDocUrl("aadhaarFront");
  const aadhaarBackUrl = getDocUrl("aadhaarBack");

  // PG Terms & Conditions helper
  const termsAndConditions =
    tenant.pg?.settings?.find((s: any) => s.key === "TERMS_AND_CONDITIONS")?.value ||
    `1. I confirm that all details provided in this registration form are accurate and complete.\n2. I acknowledge that the property management may run background verification and police checks as required.\n3. I agree to abide by the standard rules and regulations set by the PG accommodation management.`;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "grey.100", p: { xs: 2, sm: 4 } }}>
      {/* Print styles injected locally */}
      <style jsx global>{`
        @media print {
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          .no-print {
            display: none !important;
          }
          .print-container {
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            background: #ffffff !important;
          }
          .page-break-before {
            page-break-before: always;
          }
          .page-break-inside-avoid {
            page-break-inside: avoid;
          }
          table {
            page-break-inside: auto;
          }
          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
        }
      `}</style>

      {/* Action Bar (Hidden on Print) */}
      <Paper
        className="no-print"
        elevation={2}
        sx={{
          maxWidth: 900,
          mx: "auto",
          mb: 3,
          p: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderRadius: 3,
          bgcolor: "background.paper",
        }}
      >
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            PDF Profile Preview
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Verify details and click print to save as PDF.
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button variant="outlined" color="inherit" onClick={() => window.close()} startIcon={<CloseIcon />}>
            Close
          </Button>
          <Button variant="contained" color="primary" onClick={() => window.print()} startIcon={<PrintIcon />}>
            Print / Save PDF
          </Button>
        </Box>
      </Paper>

      {/* Main Document (A4 Container) */}
      <Paper
        className="print-container"
        elevation={3}
        sx={{
          maxWidth: 900,
          mx: "auto",
          p: { xs: 3, sm: 6 },
          borderRadius: 4,
          bgcolor: "background.paper",
          color: "text.primary",
          fontFamily: "Inter, Roboto, sans-serif",
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)",
        }}
      >
        {/* Document Header */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}>
          <Box sx={{ flex: 1, pr: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: "primary.main", textTransform: "uppercase", letterSpacing: "-0.5px" }}>
              {tenant.pg?.name || "PG Accommodation"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontWeight: 500 }}>
              {tenant.pg?.address || "Property Address not set"}
            </Typography>
            {tenant.pg?.phone && (
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                Phone: {tenant.pg.phone}
              </Typography>
            )}
          </Box>
          <Box sx={{ textAlign: "right" }}>
            <Typography
              variant="overline"
              sx={{
                bgcolor: "primary.light",
                color: "primary.contrastText",
                px: 1.5,
                py: 0.8,
                borderRadius: 1.5,
                fontWeight: 700,
                fontSize: "0.75rem",
                display: "inline-block",
              }}
            >
              RESIDENT PROFILE RECORD
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
              Document ID: {tenant.id.substring(0, 8).toUpperCase()}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ borderBottomWidth: 2, mb: 4, borderColor: "primary.main" }} />

        {/* Section 1: Personal Details & Picture */}
        <Box sx={{ mb: 4 }} className="page-break-inside-avoid">
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main", mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <PersonIcon fontSize="small" /> 1. Resident Personal Profile
          </Typography>
          <Grid container spacing={3}>
            {/* Details Column */}
            <Grid size={{ xs: 12, sm: 8 }}>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Full Name</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{tenant.name}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Father's Name</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{tenant.fatherName || "N/A"}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Phone Number</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{tenant.phone}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Email Address</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{tenant.email}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Date of Birth</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {tenant.dob ? new Date(tenant.dob).toLocaleDateString() : "N/A"}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Gender</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{tenant.gender || "N/A"}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Blood Group</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{tenant.bloodGroup || "N/A"}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Emergency Contact</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{tenant.emergencyContact || "N/A"}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Permanent Address</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{tenant.address || "N/A"}</Typography>
                </Grid>
              </Grid>
            </Grid>

            {/* Photo Column */}
            <Grid size={{ xs: 12, sm: 4 }} sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContext: "flex-start" }}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: "block" }}>Resident Photo</Typography>
              {photoUrl ? (
                <Box
                  sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 3,
                    p: 0.5,
                    bgcolor: "background.default",
                    display: "inline-block",
                  }}
                >
                  <img
                    src={photoUrl}
                    alt="Resident"
                    style={{ width: "140px", height: "140px", objectFit: "cover", borderRadius: "10px" }}
                  />
                </Box>
              ) : (
                <Box
                  sx={{
                    width: "140px",
                    height: "140px",
                    border: "1px dashed",
                    borderColor: "divider",
                    borderRadius: 3,
                    bgcolor: "grey.50",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography variant="caption" color="text.secondary">No Photo</Typography>
                </Box>
              )}
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Section 2: Room Stay & Employment Details */}
        <Box sx={{ mb: 4 }} className="page-break-inside-avoid">
          <Grid container spacing={4}>
            {/* Stay Details */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main", mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
                <HomeIcon fontSize="small" /> 2. Room Stay & Occupancy
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Allocated Room</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {tenant.bed ? `Room ${tenant.bed.room.number}` : "Unallocated"}
                  </Typography>
                </Grid>
                <Grid size={{xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Allocated Bed</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {tenant.bed ? `Bed ${tenant.bed.number}` : "Unallocated"}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Room Sharing Type</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {tenant.bed?.room?.type || "N/A"}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Floor Location</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {tenant.bed?.room?.floor ? `Floor ${tenant.bed.room.floor.number}` : "N/A"}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Joining Date</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {new Date(tenant.joiningDate).toLocaleDateString()}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Monthly Rent Amount</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: "primary.main" }}>
                    ₹{tenant.bed?.room?.rentAmount ? Number(tenant.bed.room.rentAmount).toLocaleString("en-IN") : "0"} / mo
                  </Typography>
                </Grid>
              </Grid>
            </Grid>

            {/* Employment Details */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main", mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
                <PersonIcon fontSize="small" /> 3. Employment & Professional Details
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Occupation</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{tenant.occupation || "N/A"}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Company Name</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{tenant.company || "N/A"}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Vehicle Number</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{tenant.vehicleNum || "N/A"}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Police Verification</Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      color: tenant.policeVerified ? "success.main" : "warning.main",
                    }}
                  >
                    {tenant.policeVerified ? "Verified" : "Pending Verification"}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Section 3: Government Identification */}
        <Box sx={{ mb: 4 }} className="page-break-inside-avoid">
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main", mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <DocIcon fontSize="small" /> 4. Government Verification & Identity Proofs
          </Typography>
          <Grid container spacing={3} sx={{ mb: 2 }}>
            <Grid size={{ xs: 4 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Aadhaar Card Number</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{tenant.aadhaarNum || "N/A"}</Typography>
            </Grid>
            <Grid size={{ xs: 4 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>PAN Card Number</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{tenant.panNum || "N/A"}</Typography>
            </Grid>
            <Grid size={{ xs: 4 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Passport Number</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{tenant.passportNum || "N/A"}</Typography>
            </Grid>
          </Grid>

          {/* Aadhaar Images */}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>Aadhaar Front View</Typography>
              {aadhaarFrontUrl ? (
                <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden", height: 140, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "grey.50" }}>
                  <img src={aadhaarFrontUrl} alt="Aadhaar Front" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                </Box>
              ) : (
                <Box sx={{ border: "1px dashed", borderColor: "divider", borderRadius: 2, p: 2, height: 140, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "grey.50" }}>
                  <Typography variant="caption" color="text.secondary">No Aadhaar Front Image Uploaded</Typography>
                </Box>
              )}
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>Aadhaar Back View</Typography>
              {aadhaarBackUrl ? (
                <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden", height: 140, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "grey.50" }}>
                  <img src={aadhaarBackUrl} alt="Aadhaar Back" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                </Box>
              ) : (
                <Box sx={{ border: "1px dashed", borderColor: "divider", borderRadius: 2, p: 2, height: 140, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "grey.50" }}>
                  <Typography variant="caption" color="text.secondary">No Aadhaar Back Image Uploaded</Typography>
                </Box>
              )}
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ mb: 3 }} className="page-break-before" />

        {/* Section 4: Rent & Billing Ledger */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main", mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <PaymentIcon fontSize="small" /> 5. Account Ledger & Rent History
          </Typography>
          {tenant.rents?.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No billing records found for this resident.</Typography>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "grey.50" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Month / Year</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Rent</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Food Charges</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Maintenance</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Total Billed</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Paid</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Balance</TableCell>
                    <TableCell sx={{ fontWeight: 700 }} align="center">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tenant.rents.map((rent: any) => {
                    const months = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                    return (
                      <TableRow key={rent.id}>
                        <TableCell sx={{ fontWeight: 600 }}>{`${months[rent.month]} ${rent.year}`}</TableCell>
                        <TableCell>₹{Number(rent.rentAmount).toLocaleString("en-IN")}</TableCell>
                        <TableCell>₹{Number(rent.foodAmount).toLocaleString("en-IN")}</TableCell>
                        <TableCell>₹{Number(rent.maintenanceAmount).toLocaleString("en-IN")}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>₹{Number(rent.totalAmount).toLocaleString("en-IN")}</TableCell>
                        <TableCell sx={{ color: "success.main" }}>₹{Number(rent.totalPaid).toLocaleString("en-IN")}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: Number(rent.remainingBalance) > 0 ? "error.main" : "text.primary" }}>
                          ₹{Number(rent.remainingBalance).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell align="center">
                          <Box
                            component="span"
                            sx={{
                              display: "inline-block",
                              px: 1,
                              py: 0.2,
                              borderRadius: 1,
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              bgcolor:
                                rent.status === "PAID"
                                  ? "success.light"
                                  : rent.status === "PARTIAL"
                                  ? "warning.light"
                                  : "error.light",
                              color:
                                rent.status === "PAID"
                                  ? "success.contrastText"
                                  : rent.status === "PARTIAL"
                                  ? "warning.contrastText"
                                  : "error.contrastText",
                            }}
                          >
                            {rent.status}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>

        {/* Section 5: Payments Log */}
        <Box sx={{ mb: 4 }} className="page-break-inside-avoid">
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "text.secondary", mb: 1.5 }}>
            Recent Payments Log
          </Typography>
          {tenant.payments?.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No payment records logged.</Typography>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "grey.50" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Receipt No.</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Payment Method</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Reference ID</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
                    <TableCell sx={{ fontWeight: 700 }} align="center">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tenant.payments.map((pm: any) => (
                    <TableRow key={pm.id}>
                      <TableCell>{new Date(pm.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{pm.receiptNumber || "N/A"}</TableCell>
                      <TableCell>{pm.method}</TableCell>
                      <TableCell sx={{ fontFamily: "monospace", fontSize: "0.8rem" }}>{pm.referenceId || "N/A"}</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "success.main" }}>₹{Number(pm.amount).toLocaleString("en-IN")}</TableCell>
                      <TableCell align="center">
                        <Box
                          component="span"
                          sx={{
                            display: "inline-block",
                            px: 1,
                            py: 0.2,
                            borderRadius: 1,
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            bgcolor: pm.status === "SUCCESS" || pm.status === "COMPLETED" ? "success.light" : "warning.light",
                            color: pm.status === "SUCCESS" || pm.status === "COMPLETED" ? "success.contrastText" : "warning.contrastText",
                          }}
                        >
                          {pm.status}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>

        <Divider sx={{ mb: 3 }} className="page-break-before" />

        {/* Section 6: Terms & Custom Conditions */}
        <Box sx={{ mb: 4 }} className="page-break-inside-avoid">
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main", mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <DocIcon fontSize="small" /> 6. PG Terms & Rules Acceptance
          </Typography>
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              bgcolor: "grey.50",
              borderRadius: 2,
              borderLeft: "4px solid",
              borderLeftColor: "primary.main",
              mb: 3,
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "text.primary", mb: 1 }}>
              Agreement & Rules of Stay:
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-line", lineHeight: 1.6 }}>
              {termsAndConditions}
            </Typography>
          </Paper>

          {/* Consent Details */}
          <Paper variant="outlined" sx={{ p: 2.5, bgcolor: "success.50", borderColor: "success.light", borderRadius: 2, display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
            <CheckCircleIcon color="success" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="subtitle2" sx={{ color: "success.dark", fontWeight: 700 }}>
                Digital Declaration & Consent Logged
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                The resident &quot;<strong>{tenant.name}</strong>&quot; signed and agreed to all terms during self-registration.
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5, fontWeight: 500 }}>
                Consent Date: {new Date(tenant.joiningDate).toLocaleDateString()} | Declared IP: Verified Secure Self-Registration Link
              </Typography>
            </Box>
          </Paper>
        </Box>

        {/* Section 7: Signatures */}
        <Box sx={{ mt: 6 }} className="page-break-inside-avoid">
          <Grid container spacing={6}>
            {/* Resident Signature */}
            <Grid size={{ xs: 6 }} sx={{ textAlign: "center" }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, display: "block" }}>
                Resident Signature
              </Typography>
              {signatureUrl ? (
                <Box sx={{ borderBottom: "1px solid", borderColor: "grey.400", pb: 1, display: "inline-block", minWidth: 200, height: 60 }}>
                  <img src={signatureUrl} alt="Resident Signature" style={{ height: "100%", maxWidth: 180, objectFit: "contain" }} />
                </Box>
              ) : (
                <Box sx={{ borderBottom: "1px solid", borderColor: "grey.400", pb: 1, display: "inline-flex", alignItems: "flex-end", justifyContent: "center", minWidth: 200, height: 60 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontStyle: "italic" }}>
                    Digitally Acknowledged
                  </Typography>
                </Box>
              )}
              <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>
                {tenant.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                Resident / Applicant
              </Typography>
            </Grid>

            {/* Landlord Signature */}
            <Grid size={{ xs: 6 }} sx={{ textAlign: "center" }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, display: "block" }}>
                Property Management / Landlord Signature
              </Typography>
              <Box sx={{ borderBottom: "1px solid", borderColor: "grey.400", pb: 1, display: "inline-block", minWidth: 200, height: 60 }}>
                {/* Blank space for physical stamp/sign */}
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>
                Authorized Signatory
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                {tenant.pg?.name || "PG Accommodation"}
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Box>
  );
}

export default function TenantPdfPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", gap: 2 }}>
          <CircularProgress size={30} />
          <Typography variant="body1" color="text.secondary">
            Loading preview page components...
          </Typography>
        </Box>
      }
    >
      <TenantPdfContent />
    </Suspense>
  );
}
