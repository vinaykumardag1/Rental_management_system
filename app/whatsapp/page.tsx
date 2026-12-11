"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  TextField,
  Button,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from "@mui/material";
import {
  WhatsApp as WhatsAppIcon,
  Refresh as RefreshIcon,
  CheckCircle as ActiveIcon,
  Cancel as InactiveIcon,
  ContentCopy as CopyIcon,
  Launch as LaunchIcon,
  Search as SearchIcon,
  CloudQueue as QueueIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";

export default function WhatsAppSettingsPage() {
  const { activePg, user } = useAuthStore();
  const isAuthorized = user?.role === "SUPER_ADMIN" || user?.role === "PG_OWNER" || user?.role === "MANAGER";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [tabValue, setTabValue] = useState(0);

  // Form State
  const [accessToken, setAccessToken] = useState("");
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [wabaId, setWabaId] = useState("");
  const [verifiedNumber, setVerifiedNumber] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Search filter
  const [searchQuery, setSearchQuery] = useState("");

  // Embedded Signup Simulation Modal
  const [signupOpen, setSignupOpen] = useState(false);
  const [signupStep, setSignupStep] = useState(0);
  const [signupBusinessName, setSignupBusinessName] = useState("");
  const [signupOwnerEmail, setSignupOwnerEmail] = useState("");
  const [signupVerifiedPhone, setSignupVerifiedPhone] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const formatAutofillPhone = (raw?: string | null) => {
    if (!raw) return "";
    const trimmed = raw.trim();
    const digits = trimmed.replace(/\D/g, "");
    if (digits.length === 10) return `+91 ${digits}`;
    if (digits.length === 12 && digits.startsWith("91")) return `+91 ${digits.slice(2)}`;
    return trimmed;
  };

  const fetchConfig = async () => {
    if (!activePg?.id || activePg.id === "all") return;
    try {
      const res = await api.get(`/pg/${activePg.id}/whatsapp/config`);
      if (res.data.configured) {
        setConfig(res.data);
        setIsActive(res.data.isActive);
      } else {
        setConfig(null);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to fetch WhatsApp config.");
    }
  };

  const fetchLogs = async () => {
    if (!activePg?.id || activePg.id === "all") return;
    try {
      const res = await api.get(`/pg/${activePg.id}/whatsapp/logs`);
      setLogs(res.data || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  const fetchTemplates = async () => {
    if (!activePg?.id || activePg.id === "all") return;
    try {
      const res = await api.get(`/pg/${activePg.id}/whatsapp/templates`);
      setTemplates(res.data || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  const loadAllData = async () => {
    if (!activePg?.id || activePg.id === "all") {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    await Promise.all([fetchConfig(), fetchLogs(), fetchTemplates()]);
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, [activePg?.id]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await api.post(`/pg/${activePg.id}/whatsapp/config`, {
        accessToken,
        phoneNumberId,
        wabaId,
        verifiedNumber,
        isActive,
      });
      setSuccess("Successfully connected your WhatsApp Business Account!");
      setConfig(res.data);
      // Clear form
      setAccessToken("");
      setPhoneNumberId("");
      setWabaId("");
      setVerifiedNumber("");
      fetchLogs();
    } catch (err: any) {
      setError(err.response?.data?.error || "Connection failed. Please check credentials.");
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = async () => {
    if (!activePg?.id) return;
    if (!window.confirm("Are you sure you want to disconnect WhatsApp? You will stop sending automated notifications.")) return;

    try {
      await api.delete(`/pg/${activePg.id}/whatsapp/config`);
      setSuccess("WhatsApp Business Account disconnected successfully.");
      setConfig(null);
      setLogs([]);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to disconnect.");
    }
  };

  const handleToggleActive = async (checked: boolean) => {
    if (!activePg?.id || !config) return;
    try {
      const res = await api.post(`/pg/${activePg.id}/whatsapp/config`, {
        accessToken: "mock_existing_token", // server retains actual encrypted token if matches mock
        phoneNumberId: config.phoneNumberId,
        wabaId: config.wabaId,
        verifiedNumber: config.verifiedNumber,
        isActive: checked,
      });
      setIsActive(checked);
      setConfig(res.data);
      setSuccess(`WhatsApp notifications ${checked ? "enabled" : "disabled"} successfully.`);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to toggle status.");
    }
  };

  // Mock Embedded Signup Flow with real Owner & PG Autofill
  const triggerSimulation = () => {
    const ownerName = activePg?.owner?.name || user?.name || "";
    const ownerEmail = activePg?.owner?.email || user?.email || "";
    const ownerPhone = formatAutofillPhone(
      activePg?.phone || activePg?.owner?.phone || user?.phone
    );

    setSignupBusinessName(activePg?.name ? `${activePg.name} Business` : ownerName);
    setSignupOwnerEmail(ownerEmail);
    setSignupVerifiedPhone(ownerPhone);
    setSignupStep(0);
    setSignupOpen(true);
  };

  const handleMockSignupComplete = async () => {
    if (!activePg?.id || activePg.id === "all") return;
    const phoneToSave = signupVerifiedPhone.trim();
    if (phoneToSave.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit WhatsApp phone number.");
      return;
    }

    setSignupOpen(false);
    setSaving(true);
    setError(null);

    try {
      // Simulate OAuth exchange saving configuration with autofilled owner/PG details
      const mockToken = `mock_eaag_${Math.random().toString(36).substring(2, 15)}`;
      const mockPhoneId = `105${Math.floor(10000000 + Math.random() * 90000000)}`;
      const mockWabaId = `209${Math.floor(10000000 + Math.random() * 90000000)}`;

      const res = await api.post(`/pg/${activePg.id}/whatsapp/config`, {
        accessToken: mockToken,
        phoneNumberId: mockPhoneId,
        wabaId: mockWabaId,
        verifiedNumber: phoneToSave,
        isActive: true,
      });

      setSuccess("Connected successfully via Meta Embedded Signup!");
      setConfig(res.data);
      setIsActive(true);
      fetchLogs();
    } catch (err: any) {
      setError(err.response?.data?.error || "OAuth flow failed.");
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Standard alert or snackbar
  };

  const getStatusChipColor = (status: string) => {
    switch (status) {
      case "READ":
        return "success";
      case "DELIVERED":
        return "info";
      case "SENT":
        return "warning";
      case "FAILED":
        return "error";
      default:
        return "default";
    }
  };

  const filteredLogs = logs.filter((log) => {
    const term = searchQuery.toLowerCase();
    return (
      log.tenantPhone.toLowerCase().includes(term) ||
      log.messageType.toLowerCase().includes(term) ||
      (log.tenant?.name && log.tenant.name.toLowerCase().includes(term))
    );
  });

  if (!isAuthorized) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4 }}>
          <Alert severity="error">Access denied. Landlord, Admin or Manager status required.</Alert>
        </Box>
      </DashboardLayout>
    );
  }

  if (activePg?.id === "all") {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Alert severity="info" sx={{ borderRadius: 3 }}>
            Please select a specific property from the active property dropdown in the sidebar to configure WhatsApp integrations.
          </Alert>
        </Box>
      </DashboardLayout>
    );
  }

  const isFeatureAllowed = user?.role === "SUPER_ADMIN" || (activePg && activePg.allowedFeatures?.includes("WHATSAPP"));

  if (!isFeatureAllowed) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
          <Paper sx={{ p: 5, borderRadius: 4, textAlign: "center", maxWidth: 500, boxShadow: "0 10px 30px rgba(0,0,0,0.05)", border: "1px solid", borderColor: "divider" }}>
            <WhatsAppIcon sx={{ fontSize: 64, color: "text.disabled", mb: 2 }} />
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>WhatsApp Integrations Disabled</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
              The WhatsApp integrations feature has been disabled for this PG property by the system administrator. Please contact support or your account administrator to activate it.
            </Typography>
          </Paper>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Box sx={{ flexGrow: 1, px: { xs: 1, md: 3 }, py: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <WhatsAppIcon color="success" sx={{ fontSize: 36 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: "-0.5px" }}>
              WhatsApp Integration
            </Typography>
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            onClick={loadAllData}
            disabled={loading}
            sx={{ borderRadius: 2 }}
          >
            Refresh
          </Button>
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" onClose={() => setSuccess(null)} sx={{ mb: 3, borderRadius: 2 }}>
            {success}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {/* Connection Status Card */}
            <Grid size={12}>
              <Card sx={{ borderRadius: 4, boxShadow: "0 4px 20px rgba(0,0,0,0.05)", position: "relative", overflow: "hidden" }}>
                <Box
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "4px",
                    height: "100%",
                    bgcolor: config?.configured ? "success.main" : "text.disabled",
                  }}
                />
                <CardContent sx={{ p: 3 }}>
                  <Grid container spacing={2} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                    <Grid>
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                        Connection Status
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {config?.configured ? (
                          <>
                            <ActiveIcon color="success" />
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              Connected to {config.verifiedNumber}
                            </Typography>
                          </>
                        ) : (
                          <>
                            <InactiveIcon color="disabled" />
                            <Typography variant="body1" color="text.secondary">
                              No WhatsApp Business Account connected for this PG property.
                            </Typography>
                          </>
                        )}
                      </Box>
                    </Grid>
                    {config?.configured && (
                      <Grid>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={isActive}
                              onChange={(e) => handleToggleActive(e.target.checked)}
                              color="success"
                            />
                          }
                          label="Enable automated WhatsApp triggers"
                          sx={{ fontWeight: 600 }}
                        />
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          onClick={handleDisconnect}
                          sx={{ ml: 2, borderRadius: 2 }}
                        >
                          Disconnect
                        </Button>
                      </Grid>
                    )}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Main Tabs and Content */}
            <Grid size={12}>
              <Box sx={{ width: "100%" }}>
                <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
                  <Tabs value={tabValue} onChange={(e, val) => setTabValue(val)} variant="scrollable" scrollButtons="auto" textColor="primary" indicatorColor="primary">
                    <Tab label="Connection Details" sx={{ fontWeight: 600 }} />
                    <Tab label="Message Logs" sx={{ fontWeight: 600 }} />
                    <Tab label="Templates" sx={{ fontWeight: 600 }} />
                  </Tabs>
                </Box>

                <AnimatePresence mode="wait">
                  {tabValue === 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Grid container spacing={3}>
                        {!config?.configured ? (
                          <>
                            {/* Embedded Signup Card */}
                            <Grid size={{ xs: 12, md: 6 }}>
                              <Card sx={{
                                borderRadius: 4,
                                height: "100%",
                                border: "1px dashed",
                                borderColor: "primary.main",
                                background: (theme) => theme.palette.mode === "dark"
                                  ? "radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, rgba(17, 24, 39, 0.9) 100%)"
                                  : "radial-gradient(circle, #f5f3ff 0%, #ffffff 100%)"
                              }}>
                                <CardContent sx={{ p: 4, display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
                                  <Box>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                                      <WhatsAppIcon color="success" />
                                      <Typography variant="h6" sx={{ fontWeight: 800 }}>
                                        Meta Embedded Signup
                                      </Typography>
                                    </Box>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                                      The easiest way to connect. Authenticate with Facebook, select your WhatsApp Business portfolio, verify your phone number and allow RentPGMS access permission.
                                    </Typography>
                                  </Box>
                                  <Button
                                    variant="contained"
                                    color="success"
                                    size="large"
                                    onClick={triggerSimulation}
                                    startIcon={<LaunchIcon />}
                                    sx={{ borderRadius: 3, py: 1.5, fontWeight: 700 }}
                                  >
                                    Connect WhatsApp Account
                                  </Button>
                                </CardContent>
                              </Card>
                            </Grid>

                            {/* Manual configuration Form */}
                            <Grid size={{ xs: 12, md: 6 }}>
                              <Card sx={{ borderRadius: 4 }}>
                                <CardContent sx={{ p: 4 }}>
                                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                                    Manual API Credentials
                                  </Typography>
                                  <Box component="form" onSubmit={handleConnect}>
                                    <TextField
                                      label="Meta Permanent Access Token"
                                      type="password"
                                      variant="outlined"
                                      fullWidth
                                      value={accessToken}
                                      onChange={(e) => setAccessToken(e.target.value)}
                                      required
                                      sx={{ mb: 2 }}
                                    />
                                    <TextField
                                      label="WhatsApp Phone Number ID"
                                      variant="outlined"
                                      fullWidth
                                      value={phoneNumberId}
                                      onChange={(e) => setPhoneNumberId(e.target.value)}
                                      required
                                      sx={{ mb: 2 }}
                                    />
                                    <TextField
                                      label="WhatsApp Business Account ID (WABA ID)"
                                      variant="outlined"
                                      fullWidth
                                      value={wabaId}
                                      onChange={(e) => setWabaId(e.target.value)}
                                      required
                                      sx={{ mb: 2 }}
                                    />
                                    <TextField
                                      label="Verified WhatsApp Phone Number (e.g. +919876543210)"
                                      variant="outlined"
                                      fullWidth
                                      value={verifiedNumber}
                                      onChange={(e) => setVerifiedNumber(e.target.value)}
                                      required
                                      sx={{ mb: 3 }}
                                    />
                                    <Button
                                      type="submit"
                                      variant="contained"
                                      fullWidth
                                      disabled={saving}
                                      sx={{ borderRadius: 3, py: 1.25, fontWeight: 700 }}
                                    >
                                      {saving ? "Verifying & Connecting..." : "Save Credentials"}
                                    </Button>
                                  </Box>
                                </CardContent>
                              </Card>
                            </Grid>
                          </>
                        ) : (
                          /* Configured Details Section */
                          <Grid size={12}>
                            <Grid container spacing={3}>
                              <Grid size={{ xs: 12, md: 6 }}>
                                <Card sx={{ borderRadius: 4 }}>
                                  <CardContent sx={{ p: 4 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                                      Integration Credentials
                                    </Typography>
                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                                      <Box>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                                          PHONE NUMBER ID
                                        </Typography>
                                        <Typography variant="body1" sx={{ fontFamily: "monospace", bgcolor: "action.hover", p: 1, borderRadius: 2, mt: 0.5 }}>
                                          {config.phoneNumberId}
                                        </Typography>
                                      </Box>
                                      <Box>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                                          WHATSAPP BUSINESS ACCOUNT ID (WABA ID)
                                        </Typography>
                                        <Typography variant="body1" sx={{ fontFamily: "monospace", bgcolor: "action.hover", p: 1, borderRadius: 2, mt: 0.5 }}>
                                          {config.wabaId}
                                        </Typography>
                                      </Box>
                                      <Box>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                                          VERIFIED SENDER NUMBER
                                        </Typography>
                                        <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>
                                          {config.verifiedNumber}
                                        </Typography>
                                      </Box>
                                    </Box>
                                  </CardContent>
                                </Card>
                              </Grid>

                              <Grid size={{ xs: 12, md: 6 }}>
                                <Card sx={{ borderRadius: 4 }}>
                                  <CardContent sx={{ p: 4 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                                      <QueueIcon color="primary" />
                                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                        Webhook Configurations
                                      </Typography>
                                    </Box>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                                      Copy these settings and paste them into your Facebook Developer Portal Webhooks configuration under "WhatsApp Business Account".
                                    </Typography>

                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                                      <Box>
                                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                                            WEBHOOK CALLBACK URL
                                          </Typography>
                                          <IconButton size="small" onClick={() => copyToClipboard(config.webhookUrl)}>
                                            <CopyIcon fontSize="inherit" />
                                          </IconButton>
                                        </Box>
                                        <Typography variant="body2" sx={{ fontFamily: "monospace", bgcolor: "action.hover", p: 1, borderRadius: 2, mt: 0.5, wordBreak: "break-all" }}>
                                          {config.webhookUrl}
                                        </Typography>
                                      </Box>

                                      <Box>
                                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                                            VERIFY TOKEN
                                          </Typography>
                                          <IconButton size="small" onClick={() => copyToClipboard(config.webhookVerifyToken)}>
                                            <CopyIcon fontSize="inherit" />
                                          </IconButton>
                                        </Box>
                                        <Typography variant="body2" sx={{ fontFamily: "monospace", bgcolor: "action.hover", p: 1, borderRadius: 2, mt: 0.5 }}>
                                          {config.webhookVerifyToken}
                                        </Typography>
                                      </Box>
                                    </Box>
                                  </CardContent>
                                </Card>
                              </Grid>
                            </Grid>
                          </Grid>
                        )}
                      </Grid>
                    </motion.div>
                  )}

                  {tabValue === 1 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card sx={{ borderRadius: 4 }}>
                        <CardContent sx={{ p: 3 }}>
                          {/* Search and Filters */}
                          <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
                            <TextField
                              size="small"
                              placeholder="Search logs by name or number..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              slotProps={{
                                input: {
                                  startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />,
                                }
                              }}
                              sx={{ width: { xs: "100%", sm: "300px" } }}
                            />
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                              Showing {filteredLogs.length} transmissions
                            </Typography>
                          </Box>

                          {!config?.configured ? (
                            <Alert severity="warning">Connect your WhatsApp Business account first to view transmission history logs.</Alert>
                          ) : filteredLogs.length === 0 ? (
                            <Box sx={{ py: 6, textAlignment: "center" }}>
                              <Typography variant="body1" color="text.secondary">
                                No logs found. Automated notifications triggers will appear here.
                              </Typography>
                            </Box>
                          ) : (
                            <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
                              <Table sx={{ minWidth: 650 }}>
                                <TableHead sx={{ bgcolor: "action.hover" }}>
                                  <TableRow>
                                    <TableCell sx={{ fontWeight: 700 }}>Tenant Name</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Recipient Phone</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Message Type</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Meta Message ID</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Delivery Status</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Timestamp</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {filteredLogs.map((log) => (
                                    <TableRow key={log.id} sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                                      <TableCell sx={{ fontWeight: 600 }}>{log.tenant?.name || "N/A"}</TableCell>
                                      <TableCell>{log.tenantPhone}</TableCell>
                                      <TableCell>
                                        <Chip label={log.messageType} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                                      </TableCell>
                                      <TableCell sx={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
                                        {log.metaMessageId ? log.metaMessageId.substring(0, 20) + "..." : "Pending"}
                                      </TableCell>
                                      <TableCell>
                                        <Chip
                                          label={log.status}
                                          color={getStatusChipColor(log.status)}
                                          size="small"
                                          sx={{ fontWeight: 800, fontSize: "0.7rem", borderRadius: 1.5 }}
                                        />
                                        {log.status === "FAILED" && log.errorMessage && (
                                          <Typography variant="caption" color="error.main" sx={{ display: "block", mt: 0.5, fontSize: "0.7rem", maxWidth: "200px" }}>
                                            {log.errorMessage}
                                          </Typography>
                                        )}
                                      </TableCell>
                                      <TableCell>
                                        <Typography variant="body2" color="text.secondary">
                                          {new Date(log.createdAt).toLocaleString("en-IN", {
                                            day: "2-digit",
                                            month: "short",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          })}
                                        </Typography>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {tabValue === 2 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Grid container spacing={3}>
                        {templates.map((tpl) => (
                          <Grid size={{ xs: 12, md: 6 }} key={tpl.name}>
                            <Card sx={{ borderRadius: 4, height: "100%" }}>
                              <CardContent sx={{ p: 4, display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between" }}>
                                <Box>
                                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                      {tpl.name === "rent_reminder" ? "Rent Reminder" : "Payment Confirmation"}
                                    </Typography>
                                    <Chip label={tpl.category} size="small" color="primary" sx={{ fontWeight: 700, borderRadius: 1 }} />
                                  </Box>
                                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                    {tpl.description}
                                  </Typography>

                                  <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 2, bgcolor: "action.hover", mb: 3, position: "relative" }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1, color: "text.secondary" }}>
                                      <WhatsAppIcon sx={{ fontSize: 16 }} />
                                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                        WHATSAPP PREVIEW
                                      </Typography>
                                    </Box>
                                    <Typography variant="body2" sx={{ fontWeight: 600, color: "text.secondary", borderBottom: "1px solid", borderColor: "divider", pb: 1, mb: 1 }}>
                                      {tpl.headerText.replace("{{PG_NAME}}", activePg?.name || "")}
                                    </Typography>
                                    <Typography variant="body2" sx={{ lineHeight: 1.5, fontFamily: "serif" }}>
                                      {tpl.bodyText}
                                    </Typography>
                                  </Box>
                                </Box>

                                <Box>
                                  <Divider sx={{ my: 2 }} />
                                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, mb: 1, display: "block" }}>
                                    TEMPLATE PARAMETER VARIABLES ({tpl.variables.length})
                                  </Typography>
                                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                                    {tpl.variables.map((v: string, i: number) => (
                                      <Chip key={i} label={`{{${i + 1}}}: ${v}`} size="small" variant="outlined" sx={{ borderRadius: 1 }} />
                                    ))}
                                  </Box>
                                </Box>
                              </CardContent>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Box>
            </Grid>
          </Grid>
        )}
      </Box>

      {/* Embedded Signup Simulated Dialog */}
      <Dialog open={signupOpen} onClose={() => setSignupOpen(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 4 } } }}>
        <DialogTitle sx={{ fontWeight: 800, bgcolor: "success.dark", color: "white", display: "flex", alignItems: "center", gap: 1.5 }}>
          <WhatsAppIcon />
          Meta Business Client login integration
        </DialogTitle>
        <DialogContent sx={{ p: 4, mt: 2 }}>
          {signupStep === 0 && (
            <Box sx={{ textAlign: "center", py: 2 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
                Connect RentPGMS to Facebook
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3, px: 2, lineHeight: 1.6 }}>
                Log in to Facebook to connect your business accounts. By connecting, you permit RentPGMS to send notifications on your behalf.
              </Typography>
              <Box
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 3,
                  p: 2,
                  mb: 3,
                  textAlign: "left",
                  bgcolor: "action.hover",
                }}
              >
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block", mb: 0.5 }}>
                  AUTO-DETECTED ACCOUNT DETAILS
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {activePg?.owner?.name || user?.name || "PG Owner"}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                  Email: {signupOwnerEmail || "Not set"} • Phone: {signupVerifiedPhone || "Not set"}
                </Typography>
              </Box>
              <Button
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                onClick={() => setSignupStep(1)}
                sx={{ borderRadius: 3, py: 1.5, fontWeight: 700 }}
              >
                Continue as {activePg?.owner?.name || user?.name || "Owner"}
              </Button>
            </Box>
          )}

          {signupStep === 1 && (
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                Confirm WhatsApp Business Profile
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Your PG &amp; owner profile details have been autofilled below. Review or edit before linking.
              </Typography>
              <Box
                sx={{
                  border: "2px solid",
                  borderColor: "primary.main",
                  borderRadius: 3,
                  p: 2.5,
                  bgcolor: "action.hover",
                  mb: 3,
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Typography variant="caption" color="primary.main" sx={{ fontWeight: 800 }}>
                    LINKED PROPERTY: {activePg?.name || ""}
                  </Typography>
                  <ActiveIcon color="primary" fontSize="small" />
                </Box>
                <TextField
                  label="Business Profile Name"
                  size="small"
                  fullWidth
                  value={signupBusinessName}
                  onChange={(e) => setSignupBusinessName(e.target.value)}
                />
                <TextField
                  label="Owner Email"
                  size="small"
                  fullWidth
                  value={signupOwnerEmail}
                  onChange={(e) => setSignupOwnerEmail(e.target.value)}
                />
                <TextField
                  label="Verified WhatsApp Phone Number"
                  size="small"
                  fullWidth
                  required
                  value={signupVerifiedPhone}
                  onChange={(e) => setSignupVerifiedPhone(e.target.value)}
                  helperText="Autofilled from your PG / Owner profile"
                />
              </Box>

              <Box sx={{ display: "flex", gap: 2 }}>
                <Button variant="outlined" onClick={() => setSignupStep(0)} sx={{ flexGrow: 1, borderRadius: 2 }}>
                  Back
                </Button>
                <Button variant="contained" color="success" onClick={handleMockSignupComplete} sx={{ flexGrow: 1, borderRadius: 2 }}>
                  Finish Linking
                </Button>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
