"use client";

import React, { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  Divider,
  Alert,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  ListItem,
  List,
  ListItemText,
} from "@mui/material";
import {
  CloudUpload as UploadIcon,
  FileDownload as DownloadIcon,
  Assignment as TemplateIcon,
  CheckCircle as SuccessIcon,
  Warning as WarningIcon,
  Cancel as ErrorIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";
import { parseCSV, arrayToCSV } from "@/lib/csv";
import { z } from "zod";

const csvTenantSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Full Name must be at least 3 characters")
    .max(100, "Full Name must be at most 100 characters")
    .regex(/^[A-Za-z\s]+$/, "Full Name can only contain alphabets and spaces"),
  email: z
    .string()
    .trim()
    .email("Invalid email format"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Mobile number must be exactly 10 digits starting with 6, 7, 8, or 9"),
  emergencyContact: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Emergency contact must be exactly 10 digits starting with 6, 7, 8, or 9"),
  fatherName: z
    .string()
    .trim()
    .min(3, "Father/Guardian Name must be at least 3 characters")
    .regex(/^[A-Za-z\s]+$/, "Father/Guardian Name can only contain alphabets and spaces"),
  dob: z
    .string()
    .min(1, "Date of Birth is required")
    .superRefine((val, ctx) => {
      const birthDate = new Date(val);
      const today = new Date();
      if (isNaN(birthDate.getTime())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Invalid date format",
        });
        return;
      }
      if (birthDate > today) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Date of Birth cannot be a future date",
        });
        return;
      }
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (age < 18) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Tenant must be at least 18 years old",
        });
      }
    }),
  gender: z.enum(["Male", "Female", "Other"], {
    message: "Gender must be Male, Female, or Other",
  }),
  address: z
    .string()
    .trim()
    .min(10, "Address must be at least 10 characters")
    .max(300, "Address must be at most 300 characters"),
  aadhaarNum: z
    .string()
    .trim()
    .regex(/^\d{12}$/, "Aadhaar must be exactly 12 digits"),
  panNum: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((val) => !val || /^[A-Z]{5}\d{4}[A-Z]{1}$/.test(val), "Invalid PAN number format"),
  bloodGroup: z
    .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], {
      message: "Invalid blood group",
    })
    .or(z.literal("")),
  occupation: z.string().optional(),
  company: z.string().optional(),
  vehicleNum: z.string().optional(),
  passportNum: z.string().optional(),
  joiningDate: z.string().optional(),
  roomNumber: z.string().optional(),
  bedNumber: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.phone && data.emergencyContact && data.phone === data.emergencyContact) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Emergency contact number must be different from your mobile number.",
      path: ["emergencyContact"],
    });
  }
});

export default function DataHubPage() {
  const { activePg } = useAuthStore();
  const [activeTab, setActiveTab] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // File Upload & Preview States
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [previewHeaders, setPreviewHeaders] = useState<string[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Import Dialog State
  const [importResult, setImportResult] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam === "rooms") setActiveTab(0);
      else if (tabParam === "tenants") setActiveTab(1);
      else if (tabParam === "expenses") setActiveTab(2);
    }
  }, []);

  const categories = [
    "Electricity", "Water", "Gas", "Groceries", "Vegetables",
    "Milk", "Internet", "StaffSalary", "Maintenance", "Cleaning",
    "Furniture", "Repair", "Medicine", "Transport", "Others"
  ];

  const handleTabChange = (_: any, newValue: number) => {
    setActiveTab(newValue);
    resetUploadState();
  };

  const resetUploadState = () => {
    setPreviewRows([]);
    setPreviewHeaders([]);
    setValidationErrors([]);
    setFileName(null);
    setError(null);
    setSuccess(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // CSV Templates Generation
  const downloadTemplate = () => {
    let headers: string[] = [];
    let sampleRow: any[] = [];
    let filename = "";

    if (activeTab === 0) {
      // Rooms template
      headers = ["floorNumber", "roomNumber", "type", "rentAmount", "depositAmount", "maintenanceAmount", "bedCount"];
      sampleRow = [1, "101", "Double Sharing", 5000, 10000, 500, 2];
      filename = "rooms_template.csv";
    } else if (activeTab === 1) {
      // Tenants template
      headers = [
        "name", "email", "phone", "fatherName", "dob", "gender", "address", 
        "emergencyContact", "occupation", "company", "bloodGroup", "vehicleNum", 
        "aadhaarNum", "panNum", "passportNum", "joiningDate", "roomNumber", "bedNumber"
      ];
      sampleRow = [
        "John Doe", "john.doe@example.com", "9876543210", "Robert Doe", "1996-05-12", "Male", 
        "123 Street Name", "9876543211", "Software Engineer", "Tech Solutions", "O+", "MH-12-XX-1234",
        "123456789012", "ABCDE1234F", "A1234567", "2026-07-01", "101", "101-A"
      ];
      filename = "tenants_template.csv";
    } else {
      // Expenses template
      headers = ["title", "amount", "category", "date", "reference", "description"];
      sampleRow = ["Milk Supply June", 3200, "Groceries", "2026-06-30", "INV-1234", "Mother Dairy Bulk Supply"];
      filename = "expenses_template.csv";
    }

    const csvContent = arrayToCSV(headers, [sampleRow]);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Export handler
  const handleExport = async () => {
    if (!activePg?.id) return;
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 0) {
        // Export Rooms
        const response = await api.get(`/pg/${activePg.id}/rooms`);
        // Flatten floor -> room -> bed data
        const headers = ["floorNumber", "roomNumber", "sharingType", "rentAmount", "depositAmount", "maintenanceAmount", "bedNumber", "bedStatus", "tenantName"];
        const rows: any[][] = [];
        response.data.forEach((floor: any) => {
          floor.rooms.forEach((room: any) => {
            if (room.beds && room.beds.length > 0) {
              room.beds.forEach((bed: any) => {
                rows.push([
                  floor.number,
                  room.number,
                  room.type,
                  room.rentAmount,
                  room.depositAmount,
                  room.maintenanceAmount,
                  bed.number,
                  bed.status,
                  bed.tenant?.name || "Unallocated"
                ]);
              });
            } else {
              rows.push([
                floor.number,
                room.number,
                room.type,
                room.rentAmount,
                room.depositAmount,
                room.maintenanceAmount,
                "N/A",
                "NO_BEDS",
                "N/A"
              ]);
            }
          });
        });
        triggerDownload(arrayToCSV(headers, rows), "rooms_export.csv");
      } else if (activeTab === 1) {
        // Export Tenants
        const response = await api.get(`/pg/${activePg.id}/tenants`);
        const headers = [
          "name", "email", "phone", "fatherName", "dob", "gender", "address", 
          "emergencyContact", "occupation", "company", "bloodGroup", "vehicleNum", 
          "aadhaarNum", "panNum", "passportNum", "joiningDate", "status", "roomNumber", "bedNumber"
        ];
        const rows = response.data.map((t: any) => [
          t.name,
          t.email,
          t.phone,
          t.fatherName || "",
          t.dob ? t.dob.substring(0, 10) : "",
          t.gender || "",
          t.address || "",
          t.emergencyContact || "",
          t.occupation || "",
          t.company || "",
          t.bloodGroup || "",
          t.vehicleNum || "",
          t.aadhaarNum || "",
          t.panNum || "",
          t.passportNum || "",
          t.joiningDate ? t.joiningDate.substring(0, 10) : "",
          t.status,
          t.bed?.room?.number || "",
          t.bed?.number || ""
        ]);
        triggerDownload(arrayToCSV(headers, rows), "tenants_export.csv");
      } else {
        // Export Expenses
        const response = await api.get(`/pg/${activePg.id}/expenses`);
        const headers = ["title", "amount", "category", "date", "reference", "description"];
        const rows = response.data.map((e: any) => [
          e.title,
          e.amount,
          e.category,
          e.date ? e.date.substring(0, 10) : "",
          e.reference || "",
          e.description || ""
        ]);
        triggerDownload(arrayToCSV(headers, rows), "expenses_export.csv");
      }
      setSuccess("Export downloaded successfully.");
    } catch (err) {
      console.error(err);
      setError("Failed to export database records.");
    } finally {
      setLoading(false);
    }
  };

  const triggerDownload = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV File Processing & Validation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setError(null);
    setSuccess(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      try {
        const parsed = parseCSV(text);
        if (parsed.length < 2) {
          setError("The CSV file is empty or missing data rows.");
          return;
        }

        const headers = parsed[0].map(h => h.trim());
        const dataRows = parsed.slice(1);
        setPreviewHeaders(headers);

        const rowsWithValidation: any[] = [];
        const errorsList: string[] = [];

        dataRows.forEach((row, index) => {
          const rowObj: any = {};
          headers.forEach((header, colIdx) => {
            rowObj[header] = row[colIdx] || "";
          });

          // Row number for error reporting (1-indexed, starting from data row, so index + 2)
          const rowNum = index + 2; 
          const validation = validateRow(rowObj, rowNum);
          if (validation.error) {
            errorsList.push(validation.error);
          }

          rowsWithValidation.push({
            data: rowObj,
            isValid: !validation.error,
            errorMessage: validation.error || null,
            parsedData: validation.parsed,
          });
        });

        setPreviewRows(rowsWithValidation);
        setValidationErrors(errorsList);
      } catch (err) {
        console.error(err);
        setError("Error parsing CSV. Please check the file formatting.");
      }
    };
    reader.readAsText(file);
  };

  const validateRow = (rowObj: any, rowNum: number): { error: string | null; parsed: any } => {
    const parsed: any = {};

    if (activeTab === 0) {
      // Rooms Validation
      const floorNum = parseInt(rowObj.floorNumber);
      const roomNum = rowObj.roomNumber?.trim();
      const rentAmt = parseFloat(rowObj.rentAmount);
      const bedCnt = parseInt(rowObj.bedCount);

      if (isNaN(floorNum)) return { error: `Row ${rowNum}: floorNumber must be a valid integer.`, parsed: null };
      if (!roomNum) return { error: `Row ${rowNum}: roomNumber is required.`, parsed: null };
      if (isNaN(rentAmt) || rentAmt <= 0) return { error: `Row ${rowNum}: rentAmount must be a positive number.`, parsed: null };
      if (isNaN(bedCnt) || bedCnt < 1 || bedCnt > 10) return { error: `Row ${rowNum}: bedCount must be an integer between 1 and 10.`, parsed: null };

      parsed.floorNumber = floorNum;
      parsed.roomNumber = roomNum;
      parsed.type = rowObj.type?.trim() || "Double Sharing";
      parsed.rentAmount = rentAmt;
      parsed.depositAmount = parseFloat(rowObj.depositAmount) || 0;
      parsed.maintenanceAmount = parseFloat(rowObj.maintenanceAmount) || 0;
      parsed.bedCount = bedCnt;
    } else if (activeTab === 1) {
      // Tenants Validation
      // Clean up values: remove spaces/formatting from Aadhaar/Phone, format PAN/Blood Group to uppercase
      const rawGender = rowObj.gender?.trim() || "";
      const formattedGender = rawGender
        ? rawGender.charAt(0).toUpperCase() + rawGender.slice(1).toLowerCase()
        : "Male";

      const rawData = {
        name: rowObj.name?.trim() || "",
        email: rowObj.email?.trim() || "",
        phone: (rowObj.phone || "").toString().replace(/\D/g, "").slice(0, 10),
        emergencyContact: (rowObj.emergencyContact || "").toString().replace(/\D/g, "").slice(0, 10),
        fatherName: rowObj.fatherName?.trim() || "",
        dob: rowObj.dob?.trim() || "",
        gender: formattedGender,
        address: rowObj.address?.trim() || "",
        aadhaarNum: (rowObj.aadhaarNum || "").toString().replace(/\D/g, "").slice(0, 12),
        panNum: (rowObj.panNum || "").toString().toUpperCase().trim(),
        bloodGroup: (rowObj.bloodGroup || "").toString().toUpperCase().trim(),
        occupation: rowObj.occupation?.trim() || "",
        company: rowObj.company?.trim() || "",
        vehicleNum: rowObj.vehicleNum?.trim() || "",
        passportNum: rowObj.passportNum?.trim() || "",
        joiningDate: rowObj.joiningDate?.trim() || "",
        roomNumber: rowObj.roomNumber?.trim() || "",
        bedNumber: rowObj.bedNumber?.trim() || "",
      };

      const result = csvTenantSchema.safeParse(rawData);
      if (!result.success) {
        const errorMsg = result.error.issues.map((i) => i.message).join(", ");
        return { error: `Row ${rowNum}: ${errorMsg}`, parsed: null };
      }
      return { error: null, parsed: result.data };
    } else {
      // Expenses Validation
      const title = rowObj.title?.trim();
      const amount = parseFloat(rowObj.amount);
      const category = rowObj.category?.trim();

      if (!title) return { error: `Row ${rowNum}: title is required.`, parsed: null };
      if (isNaN(amount) || amount <= 0) return { error: `Row ${rowNum}: amount must be a positive number.`, parsed: null };
      if (!category) return { error: `Row ${rowNum}: category is required.`, parsed: null };

      parsed.title = title;
      parsed.amount = amount;
      parsed.category = categories.includes(category) ? category : "Others";
      parsed.date = rowObj.date?.trim() || "";
      parsed.reference = rowObj.reference?.trim() || "";
      parsed.description = rowObj.description?.trim() || "";
    }

    return { error: null, parsed };
  };

  // Submit Import data to server
  const handleImportSubmit = async () => {
    if (!activePg?.id || previewRows.length === 0) return;
    setLoading(true);
    setError(null);
    setSuccess(null);

    const validPayload = previewRows
      .filter(r => r.isValid)
      .map(r => r.parsedData);

    if (validPayload.length === 0) {
      setError("No valid records to upload.");
      setLoading(false);
      return;
    }

    let endpoint = "";
    if (activeTab === 0) endpoint = `/pg/${activePg.id}/rooms/import`;
    else if (activeTab === 1) endpoint = `/pg/${activePg.id}/tenants/import`;
    else endpoint = `/pg/${activePg.id}/expenses/import`;

    try {
      const response = await api.post(endpoint, validPayload);
      setImportResult(response.data);
      setSuccess(`Import process completed successfully.`);
      resetUploadState();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Bulk import failed. Please correct your data and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
          Data Transfer Hub
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Import and export your PG configurations, resident files, and expense sheets seamlessly using CSV files.
        </Typography>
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

      {/* Tabs selectors */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 4 }}>
        <Tabs value={activeTab} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
          <Tab label="Rooms & Beds" sx={{ fontWeight: 600 }} />
          <Tab label="Tenants" sx={{ fontWeight: 600 }} />
          <Tab label="Expenses" sx={{ fontWeight: 600 }} />
        </Tabs>
      </Box>

      {!activePg?.id ? (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          Please select or add a PG property first.
        </Alert>
      ) : (
        <Grid container spacing={4}>
          {/* Action Panel */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ borderRadius: 3, mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Operations
                </Typography>
                
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {/* Download Template */}
                  <Button
                    variant="outlined"
                    color="primary"
                    fullWidth
                    startIcon={<TemplateIcon />}
                    onClick={downloadTemplate}
                    sx={{ py: 1.2, borderRadius: 2, justifyContent: "flex-start", textTransform: "none" }}
                  >
                    Download CSV Template
                  </Button>

                  {/* Export Database */}
                  <Button
                    variant="outlined"
                    color="secondary"
                    fullWidth
                    startIcon={<DownloadIcon />}
                    onClick={handleExport}
                    disabled={loading}
                    sx={{ py: 1.2, borderRadius: 2, justifyContent: "flex-start", textTransform: "none" }}
                  >
                    Export Current Data
                  </Button>

                  <Divider sx={{ my: 1 }} />

                  {/* Upload CSV Area */}
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Upload and Import CSV
                  </Typography>

                  <Button
                    variant="contained"
                    component="label"
                    color="primary"
                    startIcon={<UploadIcon />}
                    sx={{ py: 1.5, borderRadius: 2, textTransform: "none" }}
                  >
                    Select CSV File
                    <input
                      type="file"
                      hidden
                      accept=".csv"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                    />
                  </Button>

                  {fileName && (
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis" }}>
                        Selected: {fileName}
                      </Typography>
                      <Button color="error" size="small" onClick={resetUploadState} sx={{ minWidth: "auto", p: 0.5 }}>
                        Clear
                      </Button>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>

            {/* Zod Validation Summary Panel */}
            {previewRows.length > 0 && (
              <Card sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                    File Validation Summary
                  </Typography>

                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body2" color="text.secondary">Total Rows parsed:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{previewRows.length}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body2" color="text.secondary">Valid Rows (ready):</Typography>
                      <Typography variant="body2" color="success.main" sx={{ fontWeight: 700 }}>
                        {previewRows.filter(r => r.isValid).length}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body2" color="text.secondary">Errors detected:</Typography>
                      <Typography variant="body2" color="error.main" sx={{ fontWeight: 700 }}>
                        {validationErrors.length}
                      </Typography>
                    </Box>

                    {validationErrors.length > 0 && (
                      <Alert severity="warning" sx={{ mt: 2, borderRadius: 2, fontSize: "0.8rem" }}>
                        We detected formatting errors. Only valid rows will be uploaded. Please correct errors and re-upload if needed.
                      </Alert>
                    )}

                    <Button
                      variant="contained"
                      color="success"
                      fullWidth
                      disabled={loading || previewRows.filter(r => r.isValid).length === 0}
                      onClick={handleImportSubmit}
                      sx={{ py: 1.2, borderRadius: 2, mt: 2, textTransform: "none" }}
                    >
                      {loading ? <CircularProgress size={24} color="inherit" /> : "Confirm & Import Data"}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            )}
          </Grid>

          {/* Preview grid */}
          <Grid size={{ xs: 12, md: 8 }}>
            {previewRows.length === 0 ? (
              <Paper
                sx={{
                  p: 6,
                  textAlign: "center",
                  border: "2px dashed",
                  borderColor: "divider",
                  borderRadius: 3,
                  bgcolor: "action.hover",
                }}
              >
                <UploadIcon sx={{ fontSize: 48, color: "text.secondary", mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  No file uploaded yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400, mx: "auto" }}>
                  Download the CSV template on the left, populate your data, and select the file to view an interactive preview here.
                </Typography>
              </Paper>
            ) : (
              <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Import Data Preview
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <TableContainer sx={{ maxHeight: 500 }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Status</TableCell>
                        {previewHeaders.map((header) => (
                          <TableCell key={header}>{header}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {previewRows.map((row, idx) => (
                        <TableRow
                          key={idx}
                          hover
                          sx={{
                            bgcolor: row.isValid ? "transparent" : "#fef2f2",
                            "& td": { borderBottom: "1px solid", borderColor: row.isValid ? "divider" : "#fee2e2" },
                          }}
                        >
                          <TableCell>
                            {row.isValid ? (
                              <Chip label="Ready" size="small" color="success" sx={{ height: 20 }} />
                            ) : (
                              <Chip
                                label="Error"
                                size="small"
                                color="error"
                                sx={{ height: 20 }}
                                title={row.errorMessage}
                              />
                            )}
                          </TableCell>
                          {previewHeaders.map((header) => (
                            <TableCell
                              key={header}
                              sx={{
                                color: row.isValid ? "text.primary" : "error.main",
                                fontWeight: row.isValid ? "normal" : 600,
                              }}
                            >
                              {row.data[header] || <em style={{ opacity: 0.5 }}>empty</em>}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            )}
          </Grid>
        </Grid>
      )}

      {/* Results details popup dialog */}
      <Dialog open={Boolean(importResult)} onClose={() => setImportResult(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 1 }}>
          <SuccessIcon color="success" /> Import Operations Complete
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body1">
              {importResult?.message}
            </Typography>
          </Box>

          {importResult?.warnings && importResult.warnings.length > 0 && (
            <Box>
              <Typography variant="subtitle2" color="warning.main" sx={{ fontWeight: 700, mb: 1, display: "flex", alignItems: "center", gap: 0.5 }}>
                <WarningIcon fontSize="small" /> System Warnings ({importResult.warnings.length}):
              </Typography>
              <Paper sx={{ p: 2, bgcolor: "#fffbeb", border: "1px solid #fef3c7", maxHeight: 200, overflowY: "auto" }}>
                <List dense disablePadding>
                  {importResult.warnings.map((warn: string, idx: number) => (
                    <ListItem key={idx} sx={{ px: 0, py: 0.5 }}>
                      <ListItemText 
                        primary={<Typography variant="caption" color="text.secondary">{warn}</Typography>} 
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Box>
          )}

          {importResult?.skippedRooms && importResult.skippedRooms.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" color="error.main" sx={{ fontWeight: 700, mb: 1 }}>
                Skipped Duplicates ({importResult.skippedRooms.length}):
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {importResult.skippedRooms.map((room: string, idx: number) => (
                  <Chip key={idx} label={room} size="small" color="error" variant="outlined" />
                ))}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button variant="contained" onClick={() => setImportResult(null)}>
            Acknowledge & Close
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardLayout>
  );
}
