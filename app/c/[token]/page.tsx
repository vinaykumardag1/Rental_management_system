"use client";

import React, { useState, useEffect, use } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Chip,
  Card,
  CardContent,
  IconButton,
  Divider,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormControl,
  FormLabel,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  CloudUpload as UploadIcon,
  Building2,
  MapPin,
  Clock,
  ShieldCheck,
  Send,
  Sparkles,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import Logo from "@/components/Logo";

export default function PublicQRComplaintPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);

  const [loading, setLoading] = useState(true);
  const [qrData, setQrData] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Form Fields
  const [residentName, setResidentName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categoryName, setCategoryName] = useState("Electricity");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [preferredVisitTime, setPreferredVisitTime] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<any>(null);

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        // 1. Resolve QR token
        const qrRes = await fetch(`/api/public/qr/${token}`);
        const qrJson = await qrRes.json();

        if (!qrRes.ok) {
          throw new Error(qrJson.error || "Failed to resolve QR token.");
        }

        setQrData(qrJson.qr);
        if (qrJson.qr.roomNumber) setRoomNumber(qrJson.qr.roomNumber);
        if (qrJson.qr.building) setBuilding(qrJson.qr.building);
        if (qrJson.qr.floor) setFloor(qrJson.qr.floor);

        // 2. Fetch Active Master Categories
        const catRes = await fetch("/api/complaints/categories");
        if (catRes.ok) {
          const catData = await catRes.json();
          setCategories(catData);
          if (catData.length > 0) {
            setCategoryId(catData[0].id);
            setCategoryName(catData[0].name);
          }
        }
      } catch (err: any) {
        console.error(err);
        setFetchError(err.message || "Failed to load location details.");
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [token]);

  const handleAddImage = () => {
    if (newImageUrl.trim()) {
      setImageUrls((prev) => [...prev, newImageUrl.trim()]);
      setNewImageUrl("");
    }
  };

  const handleRemoveImage = (index: number) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            setImageUrls((prev) => [...prev, reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!roomNumber.trim()) {
      setSubmitError("Room Number is required.");
      return;
    }
    if (!title.trim() || !description.trim()) {
      setSubmitError("Please fill in Complaint Title and Description.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: qrData.propertyId,
          branchId: qrData.branchId,
          building: building || qrData.building,
          floor: floor || qrData.floor,
          roomNumber,
          residentName,
          mobileNumber,
          categoryId,
          categoryName,
          title,
          description,
          priority,
          preferredVisitTime,
          images: imageUrls,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit complaint.");
      }

      setSubmittedData(data);
    } catch (err: any) {
      console.error(err);
      setSubmitError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bg: "#090d16", backgroundColor: "#090d16", color: "#f8fafc", py: 4, px: 2 }}>
      <Container maxWidth="sm">
        {/* Header Branding */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Logo size="md" light />
          <Typography variant="caption" sx={{ display: "block", mt: 1, color: "#94a3b8", fontWeight: 600 }}>
            Public Resident Portal // Quick Service Ticket
          </Typography>
        </Box>

        {loading ? (
          <Paper sx={{ p: 6, textAlign: "center", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 4 }}>
            <CircularProgress color="success" />
            <Typography variant="body2" sx={{ color: "#94a3b8", mt: 2 }}>
              Scanning QR Code & Locating Room...
            </Typography>
          </Paper>
        ) : fetchError ? (
          <Paper sx={{ p: 4, background: "#0f172a", border: "1px solid #7f1d1d", borderRadius: 4, textAlign: "center" }}>
            <Alert severity="error" sx={{ background: "transparent", color: "#fca5a5" }}>
              {fetchError}
            </Alert>
            <Button
              variant="outlined"
              color="inherit"
              sx={{ mt: 3, color: "#fff", borderColor: "#475569" }}
              href="/complaint"
            >
              Select Property Manually
            </Button>
          </Paper>
        ) : submittedData ? (
          /* SUCCESS SCREEN */
          <Paper
            elevation={4}
            sx={{
              p: 4,
              background: "linear-gradient(180deg, #064e3b 0%, #0f172a 100%)",
              border: "1px solid #10b981",
              borderRadius: 4,
              textAlign: "center",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
            }}
          >
            <Box sx={{ width: 64, height: 64, mx: "auto", borderRadius: "50%", background: "rgba(16, 185, 129, 0.2)", display: "flex", alignItems: "center", justifyCenter: "center", border: "1px solid #10b981", mb: 2 }}>
              <CheckCircleIcon sx={{ fontSize: 40, color: "#10b981", mx: "auto", my: "auto" }} />
            </Box>

            <Typography variant="h5" sx={{ fontWeight: 800, color: "#ffffff", mb: 1 }}>
              Complaint Submitted Successfully!
            </Typography>

            <Box sx={{ my: 3, p: 2.5, background: "rgba(15, 23, 42, 0.8)", borderRadius: 3, border: "1px solid rgba(16, 185, 129, 0.3)" }}>
              <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", tracking: 1 }}>
                Complaint Ticket ID
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 900, color: "#34d399", fontFamily: "monospace", mt: 0.5 }}>
                {submittedData.complaint?.complaintNumber}
              </Typography>
            </Box>

            <Typography variant="body2" sx={{ color: "#cbd5e1", mb: 3, lineHeight: 1.6 }}>
              {submittedData.message || "We have received your complaint. Our maintenance team will resolve it as soon as possible."}
            </Typography>

            <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", mb: 3 }} />

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Button
                variant="contained"
                sx={{
                  background: "linear-gradient(90deg, #10b981, #059669)",
                  fontWeight: 700,
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: "none",
                }}
                onClick={() => {
                  setSubmittedData(null);
                  setTitle("");
                  setDescription("");
                  setImageUrls([]);
                }}
              >
                File Another Complaint
              </Button>
            </Box>
          </Paper>
        ) : (
          /* PUBLIC COMPLAINT FORM */
          <Paper
            elevation={3}
            sx={{
              p: { xs: 3, sm: 4 },
              background: "#0f172a",
              border: "1px solid #1e293b",
              borderRadius: 4,
              color: "#f8fafc",
            }}
          >
            {/* Location Header Card */}
            <Card sx={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 3, mb: 3, color: "#fff" }}>
              <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
                  <Building2 size={20} className="text-emerald-400" />
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#34d399" }}>
                    {qrData?.propertyName}
                  </Typography>
                </Box>
                {qrData?.address && (
                  <Typography variant="caption" sx={{ color: "#94a3b8", display: "flex", alignItems: "center", gap: 0.5, mb: 1.5 }}>
                    <MapPin size={14} /> {qrData.address}
                  </Typography>
                )}

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                  {qrData?.building && <Chip label={`Building: ${qrData.building}`} size="small" sx={{ background: "#0f172a", color: "#e2e8f0", fontWeight: 600, fontSize: 11 }} />}
                  {qrData?.floor && <Chip label={`Floor: ${qrData.floor}`} size="small" sx={{ background: "#0f172a", color: "#e2e8f0", fontWeight: 600, fontSize: 11 }} />}
                  {qrData?.roomNumber && <Chip label={`Room Number: ${qrData.roomNumber}`} size="small" color="success" sx={{ fontWeight: 700, fontSize: 11 }} />}
                </Box>
              </CardContent>
            </Card>

            <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5, color: "#fff" }}>
              Raise Maintenance Ticket
            </Typography>
            <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", mb: 3 }}>
              No login required. Fill details below for instant dispatch to building staff.
            </Typography>

            {submitError && (
              <Alert severity="error" sx={{ mb: 3, background: "#450a0a", color: "#fca5a5", border: "1px solid #991b1b" }}>
                {submitError}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {/* Room Number */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Room Number *"
                    fullWidth
                    required
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="e.g. 102"
                    slotProps={{
                      inputLabel: { style: { color: "#94a3b8" } },
                      input: { style: { color: "#ffffff", backgroundColor: "#1e293b", borderRadius: 8 } },
                    }}
                  />
                </Grid>

                {/* Resident Name (Optional) */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Resident Name (Optional)"
                    fullWidth
                    value={residentName}
                    onChange={(e) => setResidentName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    slotProps={{
                      inputLabel: { style: { color: "#94a3b8" } },
                      input: { style: { color: "#ffffff", backgroundColor: "#1e293b", borderRadius: 8 } },
                    }}
                  />
                </Grid>

                {/* Mobile Number (Optional) */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Mobile Number (Optional)"
                    fullWidth
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    helperText="Enter to receive SMS/WhatsApp updates"
                    slotProps={{
                      inputLabel: { style: { color: "#94a3b8" } },
                      input: { style: { color: "#ffffff", backgroundColor: "#1e293b", borderRadius: 8 } },
                      formHelperText: { style: { color: "#64748b" } },
                    }}
                  />
                </Grid>

                {/* Complaint Category */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    select
                    label="Complaint Category *"
                    fullWidth
                    required
                    value={categoryName}
                    onChange={(e) => {
                      setCategoryName(e.target.value);
                      const matched = categories.find((c) => c.name === e.target.value);
                      if (matched) setCategoryId(matched.id);
                    }}
                    slotProps={{
                      inputLabel: { style: { color: "#94a3b8" } },
                      input: { style: { color: "#ffffff", backgroundColor: "#1e293b", borderRadius: 8 } },
                    }}
                  >
                    {categories.length > 0 ? (
                      categories.map((cat) => (
                        <MenuItem key={cat.id} value={cat.name}>
                          {cat.name}
                        </MenuItem>
                      ))
                    ) : (
                      [
                        "Electricity", "Plumbing", "Water", "Internet", "WiFi",
                        "Furniture", "AC", "Fan", "Door Lock", "Cleaning",
                        "Food", "Housekeeping", "Security", "Noise", "Maintenance", "Others"
                      ].map((name) => (
                        <MenuItem key={name} value={name}>
                          {name}
                        </MenuItem>
                      ))
                    )}
                  </TextField>
                </Grid>

                {/* Complaint Title */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Complaint Title *"
                    fullWidth
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. WiFi router disconnected or Geyser tripping breaker"
                    slotProps={{
                      inputLabel: { style: { color: "#94a3b8" } },
                      input: { style: { color: "#ffffff", backgroundColor: "#1e293b", borderRadius: 8 } },
                    }}
                  />
                </Grid>

                {/* Complaint Description */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Detailed Description *"
                    fullWidth
                    required
                    multiline
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the issue in detail so caretaker/staff can debug quickly..."
                    slotProps={{
                      inputLabel: { style: { color: "#94a3b8" } },
                      input: { style: { color: "#ffffff", backgroundColor: "#1e293b", borderRadius: 8 } },
                    }}
                  />
                </Grid>

                {/* Priority Selection */}
                <Grid size={{ xs: 12 }}>
                  <FormControl component="fieldset" sx={{ width: "100%", mt: 1 }}>
                    <FormLabel sx={{ color: "#94a3b8", fontSize: 13, fontWeight: 700, mb: 1 }}>
                      Issue Priority Level
                    </FormLabel>
                    <RadioGroup
                      row
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      sx={{ gap: 2 }}
                    >
                      <FormControlLabel
                        value="LOW"
                        control={<Radio sx={{ color: "#64748b", "&.Mui-checked": { color: "#38bdf8" } }} />}
                        label={<Typography variant="body2" sx={{ color: "#e2e8f0", fontWeight: 600 }}>Low (Minor)</Typography>}
                      />
                      <FormControlLabel
                        value="MEDIUM"
                        control={<Radio sx={{ color: "#64748b", "&.Mui-checked": { color: "#f59e0b" } }} />}
                        label={<Typography variant="body2" sx={{ color: "#e2e8f0", fontWeight: 600 }}>Medium (Normal)</Typography>}
                      />
                      <FormControlLabel
                        value="HIGH"
                        control={<Radio sx={{ color: "#64748b", "&.Mui-checked": { color: "#ef4444" } }} />}
                        label={<Typography variant="body2" sx={{ color: "#fca5a5", fontWeight: 700 }}>High (Urgent)</Typography>}
                      />
                    </RadioGroup>
                  </FormControl>
                </Grid>

                {/* Preferred Visit Time (Optional) */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Preferred Visit Time (Optional)"
                    fullWidth
                    value={preferredVisitTime}
                    onChange={(e) => setPreferredVisitTime(e.target.value)}
                    placeholder="e.g. Evening 6:00 PM - 8:00 PM or Morning before 9 AM"
                    slotProps={{
                      inputLabel: { style: { color: "#94a3b8" } },
                      input: { style: { color: "#ffffff", backgroundColor: "#1e293b", borderRadius: 8 } },
                    }}
                  />
                </Grid>

                {/* Image Upload */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 700, display: "block", mb: 1 }}>
                    Upload Photos / Images (Optional)
                  </Typography>

                  <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadIcon size={16} />}
                      sx={{ color: "#34d399", borderColor: "#059669", textTransform: "none" }}
                    >
                      Choose Files
                      <input type="file" hidden multiple accept="image/*" onChange={handleFileUpload} />
                    </Button>

                    <TextField
                      size="small"
                      placeholder="Paste Image URL"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      sx={{ flexGrow: 1 }}
                      slotProps={{
                        input: { style: { color: "#ffffff", backgroundColor: "#1e293b" } },
                      }}
                    />
                    <Button variant="contained" color="secondary" onClick={handleAddImage} sx={{ textTransform: "none" }}>
                      Add
                    </Button>
                  </Box>

                  {imageUrls.length > 0 && (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                      {imageUrls.map((url, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            position: "relative",
                            width: 70,
                            height: 70,
                            borderRadius: 2,
                            overflow: "hidden",
                            border: "1px solid #334155",
                          }}
                        >
                          <img src={url} alt={`upload-${idx}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          <IconButton
                            size="small"
                            onClick={() => handleRemoveImage(idx)}
                            sx={{ position: "absolute", top: 2, right: 2, background: "rgba(0,0,0,0.7)", color: "#f87171", p: 0.5 }}
                          >
                            <DeleteIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Grid>

                {/* Submit Button */}
                <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={submitting}
                    sx={{
                      background: "linear-gradient(90deg, #10b981, #059669)",
                      color: "#ffffff",
                      py: 1.8,
                      borderRadius: 3,
                      fontWeight: 800,
                      fontSize: 16,
                      textTransform: "none",
                      boxShadow: "0 10px 15px -3px rgba(16, 185, 129, 0.3)",
                      "&:hover": {
                        background: "linear-gradient(90deg, #059669, #047857)",
                      },
                    }}
                  >
                    {submitting ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      <Box sx={{ display: "flex", items: "center", justifyCenter: "center", gap: 1 }}>
                        <span>Submit Complaint</span>
                        <Send size={18} />
                      </Box>
                    )}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        )}
      </Container>
    </Box>
  );
}
