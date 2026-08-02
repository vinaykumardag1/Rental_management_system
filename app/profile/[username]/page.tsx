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
  TextField,
  Avatar,
  Divider,
  Alert,
  CircularProgress,
  Chip,
  InputAdornment,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Lock as LockIcon,
  Shield as ShieldIcon,
  CalendarToday as CalendarIcon,
  Business as BusinessIcon,
  QrCode2 as QrIcon,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

const containerVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
} as const;

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export default function ProfilePage({ params }: ProfilePageProps) {
  const { username } = React.use(params);
  const { user, token, setAuth } = useAuthStore();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    currentPassword: "",
    password: "",
    confirmPassword: "",
  });

  // Property UPI settings state
  const [properties, setProperties] = useState<any[]>([]);
  const [selectedPgId, setSelectedPgId] = useState<string>("");
  const [upiForm, setUpiForm] = useState({
    upiId: "",
    upiPayeeName: "",
    termsAndConditions: "",
    maxComplaintsPerDay: "10",
  });
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSubmitting, setSettingsSubmitting] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchLatestDetails = async () => {
      try {
        const res = await api.get("/auth/me");
        const freshUser = res.data.user;
        
        const allowedRoles = ["SUPER_ADMIN", "PG_OWNER", "MANAGER"];
        if (!allowedRoles.includes(freshUser.role)) {
          router.push("/dashboard");
          return;
        }

        setForm({
          name: freshUser.name || "",
          email: freshUser.email || "",
          phone: freshUser.phone || "",
          currentPassword: "",
          password: "",
          confirmPassword: "",
        });
      } catch (err: any) {
        console.error("Failed to load profile data:", err);
        setError("Failed to fetch fresh user details from session.");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestDetails();
  }, [router]);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await api.get("/pg");
        setProperties(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedPgId(res.data[0].id);
        }
      } catch (err) {
        console.error("Failed to load properties for UPI settings:", err);
      }
    };
    fetchProperties();
  }, []);

  useEffect(() => {
    if (!selectedPgId) return;
    const fetchPgSettings = async () => {
      setSettingsLoading(true);
      setSettingsError(null);
      try {
        const res = await api.get(`/pg/${selectedPgId}/settings`);
        setUpiForm({
          upiId: res.data.UPI_ID || "",
          upiPayeeName: res.data.UPI_PAYEE_NAME || "",
          termsAndConditions: res.data.TERMS_AND_CONDITIONS || "",
          maxComplaintsPerDay: res.data.MAX_COMPLAINTS_PER_DAY || "10",
        });
      } catch (err: any) {
        console.error("Failed to load PG settings:", err);
        setSettingsError("Failed to load settings for this property.");
      } finally {
        setSettingsLoading(false);
      }
    };
    fetchPgSettings();
  }, [selectedPgId]);

  const handleUpiChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUpiForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleUpiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPgId) return;
    setSettingsSubmitting(true);
    setSettingsError(null);
    setSettingsSuccess(null);
    try {
      await api.put(`/pg/${selectedPgId}/settings`, {
        UPI_ID: upiForm.upiId,
        UPI_PAYEE_NAME: upiForm.upiPayeeName,
        TERMS_AND_CONDITIONS: upiForm.termsAndConditions,
        MAX_COMPLAINTS_PER_DAY: upiForm.maxComplaintsPerDay,
      });
      setSettingsSuccess("Property settings saved successfully.");
    } catch (err: any) {
      console.error("Failed to save settings:", err);
      setSettingsError(err.response?.data?.error || "Failed to save settings.");
    } finally {
      setSettingsSubmitting(false);
    }
  };


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Form client-side validation
    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }
    if (!form.email.trim()) {
      setError("Email is required");
      return;
    }
    if (form.password) {
      if (!form.currentPassword) {
        setError("Current password is required to set a new password");
        return;
      }
      if (form.password.length < 6) {
        setError("New password must be at least 6 characters long");
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError("New password and confirm password do not match");
        return;
      }
    }

    setSubmitting(true);
    try {
      const updatePayload: any = {
        name: form.name,
        email: form.email,
        phone: form.phone || null,
      };

      if (form.password) {
        updatePayload.currentPassword = form.currentPassword;
        updatePayload.password = form.password;
      }

      const res = await api.put("/auth/me", updatePayload);
      const updatedUser = res.data.user;

      // Update Zustand Auth Store State
      setAuth(updatedUser, token);

      setSuccess("Your profile has been updated successfully.");
      
      // Update route slug if name changed
      const currentSlug = encodeURIComponent(updatedUser.name.toLowerCase().replace(/\s+/g, "-"));
      if (currentSlug !== username) {
        router.replace(`/profile/${currentSlug}`);
      }

      // Clear security fields
      setForm((prev) => ({
        ...prev,
        currentPassword: "",
        password: "",
        confirmPassword: "",
      }));
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to update profile. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
          <CircularProgress size={50} />
        </Box>
      </DashboardLayout>
    );
  }

  // Determine badge color
  const getRoleBadge = (role: string) => {
    switch (role) {
      case "SUPER_ADMIN":
        return <Chip label="Super Admin" color="secondary" size="small" sx={{ fontWeight: 600 }} />;
      case "PG_OWNER":
        return <Chip label="Property Owner" color="primary" size="small" sx={{ fontWeight: 600 }} />;
      case "MANAGER":
        return <Chip label="Property Manager" color="info" size="small" sx={{ fontWeight: 600 }} />;
      default:
        return <Chip label={role} size="small" />;
    }
  };

  const memberSince = user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  }) : "N/A";

  const getPGsCount = () => {
    if (user?.role === "PG_OWNER") {
      return user.ownedPGs?.length || 0;
    } else if (user?.role === "MANAGER") {
      return user.managedPGs?.length || 0;
    }
    return 0;
  };

  return (
    <DashboardLayout>
      <motion.div variants={containerVariants} initial="hidden" animate="visible">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" sx={{ mb: 1, fontWeight: 700 }}>
            Account Settings ({decodeURIComponent(username)})
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Update your profile info, email configuration, and security credentials.
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
            {success}
          </Alert>
        )}

        <Grid container spacing={4}>
          {/* Left Panel: Profile Summary Card */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ height: "100%", borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
              <CardContent sx={{ px: 3, py: 4, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    fontSize: "2.5rem",
                    bgcolor: "primary.main",
                    boxShadow: "0 8px 16px -4px rgb(99 102 241 / 0.3)",
                    mb: 2.5,
                  }}
                >
                  {user?.name?.substring(0, 1).toUpperCase()}
                </Avatar>

                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  {user?.name}
                </Typography>
                
                <Box sx={{ mb: 3 }}>
                  {user && getRoleBadge(user.role)}
                </Box>

                <Divider sx={{ width: "100%", my: 2.5 }} />

                <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 2.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, textAlign: "left" }}>
                    <CalendarIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                        Member Since
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {memberSince}
                      </Typography>
                    </Box>
                  </Box>

                  {(user?.role === "PG_OWNER" || user?.role === "MANAGER") && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, textAlign: "left" }}>
                      <BusinessIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                          Properties Associated
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {getPGsCount()} {getPGsCount() === 1 ? "PG" : "PGs"}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, textAlign: "left" }}>
                    <ShieldIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                        Status
                      </Typography>
                      <Chip
                        label={user?.status || "ACTIVE"}
                        size="small"
                        color="success"
                        variant="outlined"
                        sx={{ height: 20, mt: 0.5, fontSize: "0.75rem", fontWeight: 700 }}
                      />
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Right Panel: Settings Form */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
              <CardContent sx={{ p: 4 }}>
                <Box component="form" onSubmit={handleSubmit} noValidate>
                  {/* General Details Section */}
                  <Typography variant="h5" sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3, fontWeight: 700 }}>
                    <PersonIcon color="primary" /> General Details
                  </Typography>

                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        required
                        fullWidth
                        label="Full Name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        variant="outlined"
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <PersonIcon fontSize="small" sx={{ color: "text.secondary" }} />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        required
                        fullWidth
                        label="Email Address"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        variant="outlined"
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <EmailIcon fontSize="small" sx={{ color: "text.secondary" }} />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Phone Number"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        variant="outlined"
                        placeholder="Enter phone number"
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <PhoneIcon fontSize="small" sx={{ color: "text.secondary" }} />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 4 }} />

                  {/* Security Section */}
                  <Typography variant="h5" sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3, fontWeight: 700 }}>
                    <LockIcon color="primary" /> Change Password
                  </Typography>

                  <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
                    To change your current password, fill out the fields below. Leave these fields blank if you do not wish to update your password.
                  </Typography>

                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Current Password"
                        name="currentPassword"
                        type="password"
                        value={form.currentPassword}
                        onChange={handleChange}
                        variant="outlined"
                        helperText="Required only if changing password"
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <LockIcon fontSize="small" sx={{ color: "text.secondary" }} />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="New Password"
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={handleChange}
                        variant="outlined"
                        helperText="Minimum 6 characters"
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <LockIcon fontSize="small" sx={{ color: "text.secondary" }} />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Confirm New Password"
                        name="confirmPassword"
                        type="password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        variant="outlined"
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <LockIcon fontSize="small" sx={{ color: "text.secondary" }} />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    </Grid>
                  </Grid>

                  <Box sx={{ mt: 5, display: "flex", gap: 2, justifyContent: "flex-end" }}>
                    <Button
                      variant="outlined"
                      color="inherit"
                      disabled={submitting}
                      onClick={() => {
                        // Reset form fields to current values
                        if (user) {
                          setForm({
                            name: user.name || "",
                            email: user.email || "",
                            phone: user.phone || "",
                            currentPassword: "",
                            password: "",
                            confirmPassword: "",
                          });
                        }
                        setError(null);
                        setSuccess(null);
                      }}
                    >
                      Reset
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disabled={submitting}
                      sx={{ minWidth: 140 }}
                    >
                      {submitting ? <CircularProgress size={24} color="inherit" /> : "Save Changes"}
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Property Settings (Payments & Terms) Card */}
            {properties.length > 0 && (
              <Card sx={{ mt: 4, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
                <CardContent sx={{ p: 4 }}>
                  <Box component="form" onSubmit={handleUpiSubmit} noValidate>
                    <Typography variant="h5" sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2, fontWeight: 700 }}>
                      <QrIcon color="primary" /> Property Settings (Payments & Terms)
                    </Typography>
                    
                    <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
                      Configure standard Indian UPI payment details and Terms & Conditions for self-registration for your properties.
                    </Typography>

                    {settingsError && (
                      <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                        {settingsError}
                      </Alert>
                    )}

                    {settingsSuccess && (
                      <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                        {settingsSuccess}
                      </Alert>
                    )}

                    <Grid container spacing={3}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl fullWidth>
                          <InputLabel id="property-select-label">Select Property</InputLabel>
                          <Select
                            labelId="property-select-label"
                            id="property-select"
                            value={selectedPgId}
                            label="Select Property"
                            onChange={(e) => setSelectedPgId(e.target.value as string)}
                          >
                            {properties.map((pg) => (
                              <MenuItem key={pg.id} value={pg.id}>
                                {pg.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          required
                          fullWidth
                          label="UPI ID / VPA"
                          name="upiId"
                          value={upiForm.upiId}
                          onChange={handleUpiChange}
                          placeholder="e.g. name@upi or stayhub@ybl"
                          disabled={settingsLoading}
                          helperText="The UPI VPA address to receive tenant payments"
                        />
                      </Grid>

                      <Grid size={{ xs: 12 }}>
                        <TextField
                          required
                          fullWidth
                          label="UPI Payee Name / Merchant Name"
                          name="upiPayeeName"
                          value={upiForm.upiPayeeName}
                          onChange={handleUpiChange}
                          placeholder="e.g. Royal PG Accommodations"
                          disabled={settingsLoading}
                          helperText="Name displayed on the tenant's payment app during verification"
                        />
                      </Grid>

                      <Grid size={{ xs: 12 }}>
                        <TextField
                          required
                          fullWidth
                          type="number"
                          label="Daily Complaint Submission Limit"
                          name="maxComplaintsPerDay"
                          value={upiForm.maxComplaintsPerDay}
                          onChange={handleUpiChange}
                          placeholder="e.g. 10"
                          disabled={settingsLoading}
                          helperText="Maximum number of complaints allowed per day for this property (prevents spam and high API billing)"
                        />
                      </Grid>

                      <Grid size={{ xs: 12 }}>
                        <TextField
                          fullWidth
                          multiline
                          rows={4}
                          label="Property Terms & Conditions"
                          name="termsAndConditions"
                          value={upiForm.termsAndConditions}
                          onChange={handleUpiChange}
                          placeholder="Enter rules, payment terms, or custom policies..."
                          disabled={settingsLoading}
                          helperText="These terms and conditions will be shown to tenants during self-registration."
                        />
                      </Grid>
                    </Grid>

                    <Box sx={{ mt: 4, display: "flex", gap: 2, justifyContent: "flex-end" }}>
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        disabled={settingsSubmitting || settingsLoading}
                        sx={{ minWidth: 160 }}
                      >
                        {settingsSubmitting ? <CircularProgress size={24} color="inherit" /> : "Save Property Settings"}
                      </Button>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </motion.div>
    </DashboardLayout>
  );
}
