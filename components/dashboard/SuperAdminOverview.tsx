import React, { useState, useEffect } from "react";
import {
  Grid,
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  Avatar,
  ListItemText,
  Chip,
  Divider,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  Snackbar,
} from "@mui/material";
import {
  Business as PropertyIcon,
  People as PeopleIcon,
  Bed as BedIcon,
  MonetizationOn as IncomeIcon,
  LocalAtm as ExpenseIcon,
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as OwnerIcon,
  Engineering as StaffIcon,
  DirectionsRun as VisitorIcon,
  ReportProblem as ComplaintIcon,
  AddCircleOutlined as AddIcon,
} from "@mui/icons-material";
import KPIBlock from "./KPIBlock";
import RevenueChart from "./RevenueChart";
import PropertyDirectory from "./PropertyDirectory";
import ClientLeadsManager from "./ClientLeadsManager";
import { useLanguage } from "@/components/LanguageProvider";
import api from "@/lib/api";

interface SuperAdminOverviewProps {
  adminStats: any;
  ownerAccounts: any[];
  onOpenCreate: () => void;
  onOpenEdit: (pg: any) => void;
  onDeleteAccount: (pg: any) => void;
  onAddProperty: (ownerId: string) => void;
  onToggleAccountStatus: (ownerId: string, currentStatus: string) => void;
}

export default function SuperAdminOverview({
  adminStats,
  ownerAccounts = [],
  onOpenCreate,
  onOpenEdit,
  onDeleteAccount,
  onAddProperty,
  onToggleAccountStatus,
}: SuperAdminOverviewProps) {
  const summary = adminStats?.summary || {};
  const chartData = adminStats?.chartData || [];
  const pgsList = adminStats?.pgsList || [];
  const userBreakdown = summary?.userBreakdown || {};
  const { language, t } = useLanguage();

  // Support Complaints management
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });

  const fetchComplaints = async () => {
    try {
      const res = await api.get("/admin/complaints");
      if (res.data && res.data.complaints) {
        setComplaints(res.data.complaints);
      }
    } catch (err) {
      console.error("Failed to fetch admin complaints:", err);
    } finally {
      setLoadingComplaints(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleResolveOpen = (complaint: any) => {
    setSelectedComplaint(complaint);
    setResolutionNotes(complaint.resolutionNotes || "");
    setResolveOpen(true);
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setSubmitting(true);
    try {
      await api.patch(`/admin/complaints/${selectedComplaint.id}`, {
        status: "RESOLVED",
        resolutionNotes,
      });
      setSnackbar({ open: true, message: "Support ticket marked as resolved successfully!", severity: "success" });
      setResolveOpen(false);
      fetchComplaints();
    } catch (err: any) {
      setSnackbar({ open: true, message: err.response?.data?.error || "Failed to resolve complaint.", severity: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComplaint = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this support ticket?")) return;
    try {
      await api.delete(`/admin/complaints/${id}`);
      setSnackbar({ open: true, message: "Support ticket deleted successfully!", severity: "success" });
      fetchComplaints();
    } catch (err: any) {
      setSnackbar({ open: true, message: err.response?.data?.error || "Failed to delete ticket.", severity: "error" });
    }
  };

  return (
    <>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: "-0.5px", mb: 1 }}>
          {language === "hi" ? "कार्यकारी प्रणाली अवलोकन" : language === "te" ? "కార్యనిర్వాహక వ్యవస్థ అవలోకనం" : "Executive System Overview"}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          {language === "hi" ? "संपूर्ण प्रणाली में मास्टर प्रशासनिक सांख्यिकी और संपत्ति विवरण।" : language === "te" ? "మొత్తం సిస్టమ్‌లో మాస్టర్ అడ్మినిస్ట్రేటివ్ గణాంకాలు మరియు ఆస్తి వివరాలు." : "Master administrative statistics and property details across the entire system."}
        </Typography>
      </Box>

      {/* KPI Stats Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title={language === "hi" ? "संपत्तियां (पीजी)" : language === "te" ? "ఆస్తులు (PGలు)" : "Properties (PGs)"} value={summary.totalPGs || 0} caption={language === "hi" ? "पंजीकृत संपत्तियां" : language === "te" ? "నమోదిత ఆస్తులు" : "Registered properties"} icon={<PropertyIcon />} iconBg="primary.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title={language === "hi" ? "कुल कमरे" : language === "te" ? "మొత్తం గదులు" : "Total Rooms"} value={summary.totalRooms || 0} caption={language === "hi" ? "सक्रिय कमरे" : language === "te" ? "యాక్టివ్ గదులు" : "Active system rooms"} icon={<BedIcon />} iconBg="info.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title={language === "hi" ? "कुल किरायेदार" : language === "te" ? "మొత్తం టెనెంట్లు" : "Total Tenants"} value={summary.totalTenants || 0} caption={language === "hi" ? "पंजीकृत निवासी" : language === "te" ? "నమోదిత నివాసితులు" : "Registered residents"} icon={<PeopleIcon />} iconBg="success.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title={language === "hi" ? "कुल कर्मचारी" : language === "te" ? "మొత్తం సిబ్బంది" : "Total Staff"} value={summary.totalStaff || 0} caption={language === "hi" ? "परिचालन कर्मचारी" : language === "te" ? "కార్యాచరణ సిబ్బంది" : "Operational staff"} icon={<StaffIcon />} iconBg="warning.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title={language === "hi" ? "सिस्टम लॉगिन्स" : language === "te" ? "సిస్టమ్ లాగిన్లు" : "System Logins"} value={summary.totalAccessCount || 0} caption={language === "hi" ? "कुल पहुंच इतिहास" : language === "te" ? "మొత్తం యాక్సెస్ చరిత్ర" : "Total access logs"} icon={<AdminIcon />} iconBg="secondary.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title={language === "hi" ? "शिकायत वाले पीजी" : language === "te" ? "ఫిర్యాదు ఉన్న PGలు" : "Complained PGs"} value={summary.complainedPgsCount || 0} caption={language === "hi" ? "खुले मुद्दों वाले पीजी" : language === "te" ? "ఓపెన్ ఇష్యూలతో PGలు" : "PGs with open issues"} icon={<ComplaintIcon />} iconBg="error.light" valueColor="error.main" />
        </Grid>
      </Grid>

      {/* Analytics and System Metrics Chart Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <RevenueChart title={language === "hi" ? "वैश्विक राजस्व बनाम व्यय (अंतिम 6 महीने)" : language === "te" ? "గ్లోబల్ రాబడి వర్సెస్ ఖర్చులు (గత 6 నెలలు)" : "Global Revenue vs Expenses (Last 6 Months)"} data={chartData} />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3, height: "100%", borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 650, mb: 2 }}>{language === "hi" ? "प्रणाली मेट्रिक्स और भूमिकाएं" : language === "te" ? "సిస్టమ్ మెట్రిక్స్ & పాత్రలు" : "System Metrics & Roles"}</Typography>
            <Divider sx={{ mb: 2 }} />
            <List sx={{ mt: 1 }}>
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "primary.main", mr: 2 }}><AdminIcon /></Avatar>
                <ListItemText primary={language === "hi" ? "सुपर एडमिन" : language === "te" ? "సూపర్ అడ్మిన్లు" : "Super Admins"} secondary={language === "hi" ? "प्लेटफ़ॉर्म प्रशासन" : language === "te" ? "ప్లాట్‌ఫారమ్ పరిపాలన" : "Platform administration"} />
                <Chip label={userBreakdown.SUPER_ADMIN || 0} size="small" color="primary" variant="outlined" />
              </ListItem>
              <Divider component="li" />
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "success.main", mr: 2 }}><OwnerIcon /></Avatar>
                <ListItemText primary={language === "hi" ? "पीजी मालिक" : language === "te" ? "PG యజమానులు" : "PG Owners"} secondary={language === "hi" ? "मकान मालिक और मेजबान" : language === "te" ? "భూస్వాములు & హోస్ట్‌లు" : "Landlords & hosts"} />
                <Chip label={userBreakdown.PG_OWNER || 0} size="small" color="success" variant="outlined" />
              </ListItem>
              <Divider component="li" />
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "info.main", mr: 2 }}><StaffIcon /></Avatar>
                <ListItemText primary={language === "hi" ? "प्रबंधक और कर्मचारी" : language === "te" ? "నిర్వాహకులు & సిబ్బంది" : "Managers & Staff"} secondary={language === "hi" ? "परिचालन संचालक" : language === "te" ? "కార్యాచరణ ह్యాండ్లర్లు" : "Operational handlers"} />
                <Chip label={(userBreakdown.MANAGER || 0) + (userBreakdown.STAFF || 0)} size="small" color="info" variant="outlined" />
              </ListItem>
              <Divider component="li" />
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "secondary.main", mr: 2 }}><VisitorIcon /></Avatar>
                <ListItemText primary={t.tenants} secondary={language === "hi" ? "प्रणाली के सक्रिय निवासी" : language === "te" ? "సిస్టమ్ క్రియాశీల నివాసితులు" : "System active residents"} />
                <Chip label={userBreakdown.TENANT || 0} size="small" color="secondary" variant="outlined" />
              </ListItem>
              <Divider component="li" />
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "error.main", mr: 2 }}><ComplaintIcon /></Avatar>
                <ListItemText primary={language === "hi" ? "सक्रिय शिकायतें" : language === "te" ? "యాక్టివ్ ఫిర్యాదులు" : "Active Complaints"} secondary={language === "hi" ? "ओपन सिस्टम-वाइड सपोर्ट मुद्दे" : language === "te" ? "సిస్టమ్-వ్యాప్తంగా తెరిచిన మద్దతు సమస్యలు" : "Open system-wide support issues"} />
                <Chip label={summary.complaints?.active || 0} size="small" color="error" />
              </ListItem>
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Client Call Requests & Landing Page Leads */}
      <ClientLeadsManager />

      {/* Owners and Subscriptions Directory Card */}

      <Paper sx={{ p: 3, borderRadius: 3, mb: 4, border: "1px solid", borderColor: "divider" }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          {language === "hi" ? "पीजी मालिक और सदस्यता योजनाएं" : language === "te" ? "PG యజమానులు & సభ్యత్వ ప్రణాళికలు" : "PG Owners & Subscription Plans"}
        </Typography>
        <Divider sx={{ mb: 3 }} />
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ bgcolor: "action.hover" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{language === "hi" ? "मालिक का नाम" : language === "te" ? "యజమాని పేరు" : "Owner Name"}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{language === "hi" ? "ईमेल पता" : language === "te" ? "ఇమెయిల్ చిరునామా" : "Email Address"}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{language === "hi" ? "सदस्यता योजना" : language === "te" ? "సభ్యత్వ ప్రణాళిక" : "Subscription Plan"}</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>{language === "hi" ? "पीजी संपत्तियां" : language === "te" ? "PG ఆస్తులు" : "PG Properties"}</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>{language === "hi" ? "किरायेदार सीमा" : language === "te" ? "టెనెంట్ల పరిమితి" : "Tenants Limit"}</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>{language === "hi" ? "स्थिति" : language === "te" ? "స్థితి" : "Status"}</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>{language === "hi" ? "कार्रवाई" : language === "te" ? "చర్యలు" : "Actions"}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ownerAccounts.map((owner) => {
                const limitReached = owner.pgs.length >= (owner.subscription?.maxPGs || 2);
                const isActive = owner.status === "ACTIVE";
                return (
                  <TableRow key={owner.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{owner.name}</TableCell>
                    <TableCell>{owner.email}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 550 }}>
                        {owner.subscription?.planName || "Enterprise"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {language === "hi" ? "समाप्त:" : language === "te" ? "ముగుస్తుంది:" : "Ends:"} {owner.subscription ? new Date(owner.subscription.endDate).toLocaleDateString() : "N/A"}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${owner.pgs.length} / ${owner.subscription?.maxPGs || 2}`}
                        color={limitReached ? "error" : "primary"}
                        size="small"
                        sx={{ fontWeight: 700, borderRadius: 1 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {owner.subscription?.maxTenants || 100}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={owner.status}
                        color={isActive ? "success" : "error"}
                        size="small"
                        sx={{ fontWeight: 700, borderRadius: 1 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: "inline-flex", gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<AddIcon />}
                          onClick={() => onAddProperty(owner.id)}
                          disabled={limitReached}
                          sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 700 }}
                        >
                          {limitReached ? (language === "hi" ? "अधिकतम पीजी सीमा" : language === "te" ? "గరిష్ట PGలు చేరారు" : "Max PGs Reached") : (language === "hi" ? "स्थान जोड़ें" : language === "te" ? "స్థానాన్ని జోడించండి" : "Add Location")}
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          color={isActive ? "error" : "success"}
                          onClick={() => onToggleAccountStatus(owner.id, owner.status)}
                          sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 700, minWidth: 100 }}
                        >
                          {isActive ? (language === "hi" ? "निष्क्रिय करें" : language === "te" ? "డియాక్టివేట్ చేయండి" : "Deactivate") : (language === "hi" ? "सक्रिय करें" : language === "te" ? "యాక్టివెట్ చేయండి" : "Activate")}
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Existing Property Directory list */}
      <PropertyDirectory pgsList={pgsList} onCreateClick={onOpenCreate} onEditClick={onOpenEdit} onDeleteClick={onDeleteAccount} />

      <Box sx={{ height: 24 }} />

      {/* Owner complaints & Support requests */}
      <Paper sx={{ p: 3, borderRadius: 3, mb: 4, border: "1px solid", borderColor: "divider" }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
          <ComplaintIcon color="error" /> PG Owners Support & Feedback Tickets
        </Typography>
        <Divider sx={{ mb: 3 }} />
        {loadingComplaints ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={30} />
          </Box>
        ) : complaints.length > 0 ? (
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: "action.hover" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Ticket No</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Owner Details</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Title & Issue Details</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Submitted Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {complaints.map((c) => {
                  const isResolved = c.status === "RESOLVED";
                  return (
                    <TableRow key={c.id} hover>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>{c.complaintNumber}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.owner?.name}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>{c.owner?.email}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.title}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis" }}>
                          {c.description}
                        </Typography>
                        {c.resolutionNotes && (
                          <Box sx={{ mt: 1, p: 1, bgcolor: "success.light", color: "success.contrastText", borderRadius: 1, fontSize: 11 }}>
                            <strong>Resolution Remarks:</strong> {c.resolutionNotes}
                          </Box>
                        )}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={c.status}
                          size="small"
                          color={isResolved ? "success" : c.status === "IN_PROGRESS" ? "warning" : "info"}
                          sx={{ fontWeight: 700, borderRadius: 1 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => handleResolveOpen(c)}
                            sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 700 }}
                          >
                            {isResolved ? "View Info" : "Resolve"}
                          </Button>
                          <Button
                            variant="outlined"
                            size="small"
                            color="error"
                            onClick={() => handleDeleteComplaint(c.id)}
                            sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 700 }}
                          >
                            Delete
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>
            No platform support requests or complaints received from owners.
          </Typography>
        )}
      </Paper>

      {/* Background Services & Scheduler Status */}
      <Paper sx={{ p: 3, borderRadius: 3, mb: 4, border: "1px solid", borderColor: "divider" }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
          <AdminIcon color="primary" /> Background Services & System Scheduler (Cron)
        </Typography>
        <Divider sx={{ mb: 3 }} />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: "action.hover", height: "100%" }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1, display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "success.main", display: "inline-block" }} />
                WhatsApp Message Queue Polling
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Runs every <strong>3 seconds</strong> to process queued WhatsApp logs and dispatch templates/messages using Meta cloud APIs.
              </Typography>
              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                <Chip label={`Queued: ${summary.whatsappQueueStats?.QUEUED || 0}`} color="warning" size="small" sx={{ fontWeight: 600 }} />
                <Chip label={`Sent: ${summary.whatsappQueueStats?.SENT || 0}`} color="success" size="small" sx={{ fontWeight: 600 }} />
                <Chip label={`Failed: ${summary.whatsappQueueStats?.FAILED || 0}`} color="error" size="small" sx={{ fontWeight: 600 }} />
              </Box>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: "action.hover", height: "100%" }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1, display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "info.main", display: "inline-block" }} />
                Daily Database Backup Job
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Executes daily at <strong>12:00 AM (00:00)</strong> using <code>scripts/backup.ts</code> to export Postgres snapshots into local dumps.
              </Typography>
              <Chip label="Next run: Tonight at 12:00 AM" variant="outlined" color="primary" size="small" sx={{ fontWeight: 600 }} />
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Resolve Dialog */}
      <Dialog open={resolveOpen} onClose={() => setResolveOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700 }}>
          Resolve Ticket {selectedComplaint?.complaintNumber}
        </DialogTitle>
        <form onSubmit={handleResolveSubmit}>
          <DialogContent>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
              Ticket Details:
            </Typography>
            <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2, mb: 3 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {selectedComplaint?.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {selectedComplaint?.description}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
                Submitted by: {selectedComplaint?.owner?.name} ({selectedComplaint?.owner?.email})
              </Typography>
            </Box>
            {selectedComplaint?.status === "RESOLVED" ? (
              <Box sx={{ p: 2, bgcolor: "success.light", color: "success.contrastText", borderRadius: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  Already Resolved:
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  {selectedComplaint?.resolutionNotes}
                </Typography>
              </Box>
            ) : (
              <TextField
                label="Resolution Remarks / Action Taken"
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                fullWidth
                multiline
                rows={4}
                required
                placeholder="Provide a resolution message for the PG owner..."
              />
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setResolveOpen(false)}>Close</Button>
            {selectedComplaint?.status !== "RESOLVED" && (
              <Button type="submit" variant="contained" disabled={submitting}>
                {submitting ? "Saving..." : "Mark as Resolved"}
              </Button>
            )}
          </DialogActions>
        </form>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={snackbar.severity} sx={{ width: "100%", borderRadius: 2 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}