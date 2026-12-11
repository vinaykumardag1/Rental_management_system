import React from "react";
import {
  Grid,
  Paper,
  Typography,
  Divider,
  Box,
  Avatar,
  Card,
  CardContent,
  CardActions,
  Button,
  LinearProgress,
  Chip,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Alert,
  IconButton,
  TextField,
  CircularProgress,
  Snackbar,
} from "@mui/material";
import api from "@/lib/api";
import {
  People as PeopleIcon,
  Bed as BedIcon,
  MonetizationOn as IncomeIcon,
  LocalAtm as ExpenseIcon,
  ReportProblem as ComplaintIcon,
  Business as PropertyIcon,
  SupervisorAccount as ManagerIcon,
  TrendingUp as GrowthIcon,
  CheckCircle as HealthyIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  OpenInNew as LaunchIcon,
  WhatsApp as WhatsAppIcon,
  MeetingRoom as RoomIcon,
  Assessment as ReportIcon,
  PictureAsPdf as PdfIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import KPIBlock from "./KPIBlock";
import RevenueChart from "./RevenueChart";
import VoiceAgentTester from "./VoiceAgentTester";
import { useAuthStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";

interface RegularUserOverviewProps {
  stats: any;
  managers: any[];
  pgs: any[];
  onManageManagers: () => void;
}

export default function RegularUserOverview({
  stats,
  managers,
  pgs,
  onManageManagers,
}: RegularUserOverviewProps) {
  const { activePg, setActivePg } = useAuthStore();
  const router = useRouter();
  const { language, t } = useLanguage();

  const isGlobalPortfolio = stats?.properties !== undefined;

  // Support ticket states
  const [supportComplaints, setSupportComplaints] = React.useState<any[]>([]);
  const [loadingSupport, setLoadingSupport] = React.useState(true);
  const [supportTitle, setSupportTitle] = React.useState("");
  const [supportDesc, setSupportDesc] = React.useState("");
  const [submittingSupport, setSubmittingSupport] = React.useState(false);
  const [supportSnackbar, setSupportSnackbar] = React.useState({ open: false, message: "", severity: "success" as "success" | "error" });

  const fetchSupportComplaints = React.useCallback(async () => {
    try {
      const res = await api.get("/owner/complaints");
      if (res.data && res.data.complaints) {
        setSupportComplaints(res.data.complaints);
      }
    } catch (err) {
      console.error("Failed to load owner support complaints:", err);
    } finally {
      setLoadingSupport(false);
    }
  }, []);

  React.useEffect(() => {
    fetchSupportComplaints();
  }, [fetchSupportComplaints]);

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportTitle.trim() || !supportDesc.trim()) return;
    setSubmittingSupport(true);
    try {
      await api.post("/owner/complaints", {
        title: supportTitle,
        description: supportDesc,
      });
      setSupportSnackbar({ open: true, message: "Support ticket submitted to admin successfully!", severity: "success" });
      setSupportTitle("");
      setSupportDesc("");
      fetchSupportComplaints();
    } catch (err: any) {
      setSupportSnackbar({ open: true, message: err.response?.data?.error || "Submission failed.", severity: "error" });
    } finally {
      setSubmittingSupport(false);
    }
  };

  const handleDeleteSupportComplaint = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this support ticket?")) return;
    try {
      await api.delete(`/owner/complaints/${id}`);
      setSupportSnackbar({ open: true, message: "Support ticket deleted successfully!", severity: "success" });
      fetchSupportComplaints();
    } catch (err: any) {
      setSupportSnackbar({ open: true, message: err.response?.data?.error || "Failed to delete ticket.", severity: "error" });
    }
  };

  const handlePropertyNavigate = (pgId: string, path: string) => {
    const selected = pgs.find((p) => p.id === pgId);
    if (selected) {
      setActivePg(selected);
      router.push(path);
    }
  };

  const getHealthIcon = (health: string) => {
    switch (health) {
      case "Healthy":
        return <HealthyIcon color="success" />;
      case "Low Occupancy":
      case "Pending Setup":
        return <WarningIcon color="warning" />;
      default:
        return <ErrorIcon color="error" />;
    }
  };

  const getHealthChipColor = (health: string) => {
    switch (health) {
      case "Healthy":
        return "success";
      case "Low Occupancy":
      case "Pending Setup":
        return "warning";
      default:
        return "error";
    }
  };

  if (isGlobalPortfolio) {
    return (
      <Box>
        {/* Header Section */}
        <Box sx={{ mb: 4, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: "-0.5px", mb: 0.5 }}>
              {t.portfolioOverview}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
              {t.consolidatedStats}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              color="info"
              startIcon={<ReportIcon />}
              onClick={() => router.push("/reports/monthly")}
              sx={{ borderRadius: 2.5, px: 2.5, py: 1, fontWeight: 700 }}
            >
              Expense PDF Report
            </Button>
            <Button
              variant="outlined"
              color="success"
              startIcon={<PdfIcon />}
              onClick={() => router.push("/reports/all-invoices")}
              sx={{ borderRadius: 2.5, px: 2.5, py: 1, fontWeight: 700 }}
            >
              Batch Tenant Invoices
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<ManagerIcon />}
              onClick={onManageManagers}
              sx={{ borderRadius: 2.5, px: 3, py: 1, fontWeight: 700 }}
            >
              {t.manageManagers} ({managers.length})
            </Button>
          </Box>
        </Box>

        {/* Smart Insights Panel */}
        {stats.insights && stats.insights.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
              <Typography component="span" sx={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", bgcolor: "warning.main" }} />
              {t.portfolioInsights}
            </Typography>
            <Grid container spacing={2}>
              {stats.insights.map((insight: any, i: number) => (
                <Grid size={{ xs: 12, md: 6 }} key={i}>
                  <Alert severity={insight.severity} sx={{ borderRadius: 3, fontWeight: 550, boxShadow: "0 2px 10px rgba(0,0,0,0.02)" }}>
                    {insight.text}
                  </Alert>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Global KPIs Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <KPIBlock title={t.totalTenants} value={stats?.tenants?.active || 0} caption={t.acrossAllPgs} icon={<PeopleIcon />} iconBg="primary.light" />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <KPIBlock
              title={t.portfolioOccupancy}
              value={`${stats?.beds?.occupied || 0} / ${stats?.beds?.total || 0}`}
              caption={`${stats?.beds?.vacant || 0} ${language === "hi" ? "खाली बिस्तर" : language === "te" ? "ఖాళీ బెడ్‌లు" : "Vacant Beds"}`}
              icon={<BedIcon />}
              iconBg="success.light"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <KPIBlock
              title={language === "hi" ? "संग्रह" : language === "te" ? "సేకరణలు" : "Collections"}
              value={`₹${(stats?.rent?.collected || 0).toLocaleString()}`}
              caption={`${language === "hi" ? "इनवॉइस किया गया" : language === "te" ? "ఇన్‌వాయిస్ చేయబడింది" : "Invoiced"}: ₹${(stats?.rent?.totalInvoiced || 0).toLocaleString()}`}
              icon={<IncomeIcon />}
              iconBg="info.light"
              valueColor="success.main"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <KPIBlock
              title={language === "hi" ? "अवैतनिक किराया" : language === "te" ? "చెల్లించని అద్దె" : "Unpaid Rent"}
              value={`₹${(stats?.rent?.pending || 0).toLocaleString()}`}
              caption={language === "hi" ? "लंबित भुगतान" : language === "te" ? "పెండింగ్ చెల్లింపులు" : "Pending payments"}
              icon={<IncomeIcon />}
              iconBg="error.light"
              valueColor="error.main"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <KPIBlock
              title={language === "hi" ? "अनुमानित लाभ" : language === "te" ? "అంచనా లాభం" : "Est. Profit"}
              value={`₹${(stats?.profitEstimate || 0).toLocaleString()}`}
              caption={`${t.expenses}: ₹${(stats?.expenses?.monthly || 0).toLocaleString()}`}
              icon={<ExpenseIcon />}
              iconBg="warning.light"
            />
          </Grid>
        </Grid>

        {/* Property Cards Grid */}
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
          {t.propertyDirectory}
        </Typography>
        <Grid container spacing={3} sx={{ mb: 5 }}>
          {stats.properties.map((pg: any) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={pg.id}>
              <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                <Card sx={{ borderRadius: 4, height: "100%", boxShadow: "0 4px 20px rgba(0,0,0,0.03)", border: "1px solid", borderColor: "divider", overflow: "hidden" }}>
                  {/* Status Bar */}
                  <Box
                    sx={{
                      height: 5,
                      bgcolor: `${pg.statusColor}.main`,
                    }}
                  />
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                          {pg.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5, fontWeight: 500 }}>
                          <PropertyIcon sx={{ fontSize: 14 }} />
                          {pg.address}
                        </Typography>
                      </Box>
                      <Chip
                        label={pg.healthStatus}
                        color={getHealthChipColor(pg.healthStatus)}
                        size="small"
                        icon={getHealthIcon(pg.healthStatus)}
                        sx={{ fontWeight: 800, borderRadius: 1.5, fontSize: "0.7rem" }}
                      />
                    </Box>

                    <Divider sx={{ my: 1.5 }} />

                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid size={6}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          {language === "hi" ? "राजस्व (एकत्रित)" : language === "te" ? "రాబడి (సేకరించబడింది)" : "REVENUE (COLLECTED)"}
                        </Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "success.main" }}>
                          ₹{pg.collected.toLocaleString()}
                        </Typography>
                      </Grid>
                      <Grid size={6}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          {language === "hi" ? "लंबित किराया" : language === "te" ? "పెండింగ్ అద్దె" : "PENDING RENT"}
                        </Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "error.main" }}>
                          ₹{pg.pending.toLocaleString()}
                        </Typography>
                      </Grid>
                    </Grid>

                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          {language === "hi" ? "अधिभोग" : language === "te" ? "ఆక్యుపెన్సీ" : "OCCUPANCY"} ({pg.occupied}/{pg.totalBeds} {language === "hi" ? "बिस्तर" : language === "te" ? "బెడ్‌లు" : "Beds"})
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 700 }}>
                          {pg.occupancyRate}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={pg.occupancyRate}
                        color={pg.occupancyRate > 80 ? "success" : pg.occupancyRate > 50 ? "warning" : "error"}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>

                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                      <Chip label={`${t.complaints}: ${pg.complaints}`} size="small" variant="outlined" color={pg.complaints > 0 ? "error" : "default"} sx={{ fontWeight: 600 }} />
                      <Chip label={`${language === "hi" ? "खाली बिस्तर:" : language === "te" ? "ఖాళీ బెడ్‌లు:" : "Vacant Beds:"} ${pg.vacant}`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                    </Box>
                  </CardContent>

                  <Divider />
                  
                  {/* Shortcut Navigation Controls */}
                  <CardActions sx={{ p: 2, bgcolor: "action.hover", flexWrap: "wrap", gap: 1, justifyContent: "space-between" }}>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => handlePropertyNavigate(pg.id, "/dashboard")}
                      endIcon={<LaunchIcon sx={{ fontSize: "14px !important" }} />}
                      sx={{ borderRadius: 1.5, fontWeight: 700, textTransform: "none" }}
                    >
                      {language === "hi" ? "डैशबोर्ड खोलें" : language === "te" ? "డాష్‌బోర్డ్ తెరవండి" : "Open Dashboard"}
                    </Button>
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      <Button size="small" onClick={() => handlePropertyNavigate(pg.id, "/tenants")} sx={{ textTransform: "none", fontWeight: 600 }}>
                        {t.tenants}
                      </Button>
                      <Button size="small" onClick={() => handlePropertyNavigate(pg.id, "/rooms")} sx={{ textTransform: "none", fontWeight: 600 }}>
                        {language === "hi" ? "कमरे" : language === "te" ? "గదులు" : "Rooms"}
                      </Button>
                      <Button size="small" onClick={() => handlePropertyNavigate(pg.id, "/rent")} sx={{ textTransform: "none", fontWeight: 600 }}>
                        {language === "hi" ? "वित्त" : language === "te" ? "ఆర్థిక" : "Finance"}
                      </Button>
                    </Box>
                  </CardActions>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* Visual Analytics comparison row */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <RevenueChart title={language === "hi" ? "पोर्टफोलियो राजस्व बनाम व्यय (अंतिम 6 महीने)" : language === "te" ? "పోర్ట్‌ఫోలియో రాబడి వర్సెస్ ఖర్చులు (గత 6 నెలలు)" : "Portfolio Revenue vs Expenses (Last 6 Months)"} data={stats?.chartData || []} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 3, height: "100%", borderRadius: 4, boxShadow: "0 4px 20px rgba(0,0,0,0.02)", border: "1px solid", borderColor: "divider" }}>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                {language === "hi" ? "संपत्ति प्रदर्शन सूची" : language === "te" ? "ఆస్తుల పనితీరు జాబితా" : "Properties Performance List"}
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <TableContainer sx={{ maxHeight: 300 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>{language === "hi" ? "संपत्ति" : language === "te" ? "ఆస్తి" : "Property"}</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>{language === "hi" ? "अधिभोग" : language === "te" ? "ఆక్యుపెన్సీ" : "Occupancy"}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>{language === "hi" ? "लंबित" : language === "te" ? "పెండింగ్" : "Pending"}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.properties.map((p: any) => (
                      <TableRow key={p.id} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{p.name}</TableCell>
                        <TableCell align="center">
                          <Chip label={`${p.occupancyRate}%`} size="small" color={p.occupancyRate > 75 ? "success" : "warning"} variant="outlined" sx={{ fontWeight: 700, borderRadius: 1 }} />
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: p.pending > 0 ? "error.main" : "text.secondary" }}>
                          ₹{p.pending.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
        
        {/* Most Used Features */}
        <Typography variant="h6" sx={{ fontWeight: 800, mt: 5, mb: 2 }}>
          {language === "hi" ? "सबसे ज्यादा इस्तेमाल होने वाले फीचर्स" : language === "te" ? "ఎక్కువగా ఉపయోగించే విశేషాలు" : "Most Used Features"}
        </Typography>
        {renderQuickActions()}
        <VoiceAgentTester pgId={activePg?.id || "all"} pgName={activePg?.name} pgs={pgs} />
        {renderSupportSection()}
      </Box>
    );
  }

  // Standard Single-Property View Flow
  return (
    <>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title={t.tenants} value={stats?.tenants?.active || 0} caption={language === "hi" ? "सक्रिय निवासी" : language === "te" ? "యాక్టివ్ నివాసితులు" : "Active Residents"} icon={<PeopleIcon />} iconBg="primary.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KPIBlock title={language === "hi" ? "भरे हुए बिस्तर" : language === "te" ? "ఆక్రమిత బెడ్‌లు" : "Beds Occupied"} value={`${stats?.beds?.occupied || 0} / ${stats?.beds?.total || 0}`} caption={`${stats?.beds?.vacant || 0} ${language === "hi" ? "खाली बिस्तर" : language === "te" ? "ఖాళీ బెడ్‌లు" : "Vacant Beds"}`} icon={<BedIcon />} iconBg="success.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.8 }}>
          <KPIBlock title={language === "hi" ? "एकत्रित किराया (माह)" : language === "te" ? "సేకరించబడింది (నెల)" : "Collected (Month)"} value={`₹${stats?.rent?.collected || 0}`} caption={`${language === "hi" ? "कुल इनवॉइस:" : language === "te" ? "మొత్తం ఇన్‌వాయిస్:" : "Total Invoiced:"} ₹${stats?.rent?.totalInvoiced || 0}`} icon={<IncomeIcon />} iconBg="info.light" valueColor="success.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KPIBlock title={language === "hi" ? "लंबित किराया" : language === "te" ? "పెండింగ్ అద్దె" : "Pending Rent"} value={`₹${stats?.rent?.pending || 0}`} caption={language === "hi" ? "बकाया संग्रह" : language === "te" ? "బాకీ ఉన్న సేకరణలు" : "Outstanding Collections"} icon={<IncomeIcon />} iconBg="error.light" valueColor="error.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KPIBlock title={language === "hi" ? "खर्च (माह)" : language === "te" ? "ఖర్చులు (నెల)" : "Expenses (Month)"} value={`₹${stats?.expenses?.monthly || 0}`} caption={language === "hi" ? "उपयोगिता और रसोई खर्च" : language === "te" ? "యుటిలిటీ & వంటగది ఖర్చులు" : "Utility & Kitchen Outflow"} icon={<ExpenseIcon />} iconBg="warning.light" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <RevenueChart title={language === "hi" ? "राजस्व बनाम व्यय (अंतिम 6 महीने)" : language === "te" ? "రాబడి వర్సెస్ ఖర్చులు (గత 6 నెలలు)" : "Revenue vs Expenses (Last 6 Months)"} data={stats?.chartData || []} />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3, height: "100%", borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>{language === "hi" ? "संचालन मेट्रिक्स" : language === "te" ? "ఆపరేషన్ మెట్రిక్స్" : "Operation Metrics"}</Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3.5, mt: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: "error.main", width: 44, height: 44 }}><ComplaintIcon /></Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{stats?.complaints?.active || 0} {language === "hi" ? "सक्रिय शिकायतें" : language === "te" ? "యాక్టివ్ ఫిర్యాదులు" : "Active Complaints"}</Typography>
                  <Typography variant="caption" color="text.secondary">{language === "hi" ? "तत्काल स्टाफ असाइनमेंट की आवश्यकता है" : language === "te" ? "తక్షణ సిబ్బంది కేటాయింపు అవసరం" : "Requires immediate staff assignment"}</Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: "primary.main", width: 44, height: 44 }}><PeopleIcon /></Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{stats?.visitors?.today || 0} {language === "hi" ? "आज के आगंतुक" : language === "te" ? "ఈ రోజు సందర్శకులు" : "Visitors Today"}</Typography>
                  <Typography variant="caption" color="text.secondary">{language === "hi" ? "आज पंजीकृत गेट प्रविष्टियाँ" : language === "te" ? "ఈ రోజు నమోదైన గేట్ ఎంట్రీలు" : "Registered gate entries today"}</Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: "success.main", width: 44, height: 44 }}><PeopleIcon /></Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{stats?.tenants?.pendingApprovals || 0} {language === "hi" ? "लंबित शामिल होने के अनुरोध" : language === "te" ? "పెండింగ్ చేరడం అభ్యర్థనలు" : "Pending Join Requests"}</Typography>
                  <Typography variant="caption" color="text.secondary">{language === "hi" ? "कमरे और बिस्तर आवंटन की प्रतीक्षा है" : language === "te" ? "గది మరియు బెడ్ కేటాయింపు కోసం వేచి ఉంది" : "Awaiting room and bed allocation"}</Typography>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Most Used Features */}
      <Typography variant="h6" sx={{ fontWeight: 800, mt: 5, mb: 2 }}>
        {language === "hi" ? "सबसे ज्यादा इस्तेमाल होने वाले फीचर्स" : language === "te" ? "ఎక్కువగా ఉపయోగించే విశేషాలు" : "Most Used Features"}
      </Typography>
      {renderQuickActions()}
      <VoiceAgentTester pgId={activePg?.id || ""} pgName={activePg?.name} pgs={pgs} />
      {renderSupportSection()}
    </>
  );

  function renderQuickActions() {
    const quickActions = [
      {
        title: language === "hi" ? "कमरा प्रबंधक" : language === "te" ? "గది నిర్వాహకుడు" : "Room Manager",
        description: language === "hi" ? "कमरा आवंटन, रिक्तियों की जांच करें और कॉन्फ़िगरेशन संपादित करें।" : language === "te" ? "రూమ్ కేటాయింపులు, ఖాళీలను తనిఖీ చేయండి మరియు కాన్ఫిగరేషన్‌లను సవరించండి." : "Check room allocations, vacancies, and edit configurations.",
        icon: <RoomIcon sx={{ fontSize: 28, color: "#4f46e5" }} />,
        color: "rgba(79, 70, 229, 0.08)",
        border: "rgba(79, 70, 229, 0.2)",
        textColor: "#4f46e5",
        path: "/rooms",
      },
      {
        title: language === "hi" ? "किराया दर्ज करें" : language === "te" ? "అద్దె నమోదు చేయండి" : "Record Rent",
        description: language === "hi" ? "नकद/यूपीआई किराया भुगतान दर्ज करें और बहीखाता प्रबंधित करें।" : language === "te" ? "నగదు/UPI అద్దె చెల్లింపులను నమోదు చేయండి మరియు లెడ్జర్లను నిర్వహించండి." : "Record CASH/UPI rent payments and manage ledgers.",
        icon: <IncomeIcon sx={{ fontSize: 28, color: "#10b981" }} />,
        color: "rgba(16, 185, 129, 0.08)",
        border: "rgba(16, 185, 129, 0.2)",
        textColor: "#10b981",
        path: "/rent",
      },
      {
        title: language === "hi" ? "व्हाट्सएप अलर्ट" : language === "te" ? "వాట్సాప్ అలర్ట్లు" : "WhatsApp Alerts",
        description: language === "hi" ? "स्वचालित अलर्ट और एआई कस्टम अनुस्मारक भेजें।" : language === "te" ? "ఆటోమేటెడ్ అలర్ట్లు మరియు AI కస్టమ్ రిమైండర్‌లను పంపండి." : "Send automated alerts and AI custom reminders.",
        icon: <WhatsAppIcon sx={{ fontSize: 28, color: "#22c55e" }} />,
        color: "rgba(34, 197, 94, 0.08)",
        border: "rgba(34, 197, 94, 0.2)",
        textColor: "#22c55e",
        path: "/whatsapp",
      },
      {
        title: language === "hi" ? "सहायता टिकट" : language === "te" ? "మద్దతు టిక్కెట్లు" : "Support Tickets",
        description: language === "hi" ? "निवासी शिकायतें दर्ज करें और रखरखाव को ट्रैक करें।" : language === "te" ? "నివాసితుల ఫిర్యాదులను లేవనెత్తండి మరియు నిర్వహణను ట్రాక్ చేయండి." : "Raise resident complaints and track maintenance.",
        icon: <ComplaintIcon sx={{ fontSize: 28, color: "#ef4444" }} />,
        color: "rgba(239, 68, 68, 0.08)",
        border: "rgba(239, 68, 68, 0.2)",
        textColor: "#ef4444",
        path: "/complaints",
      },
      {
        title: language === "hi" ? "खर्च ट्रैक करें" : language === "te" ? "ఖర్చులను ట్రాక్ చేయండి" : "Track Expenses",
        description: language === "hi" ? "पीजी बिल, सहायकों के वेतन और परिचालन लागत को लॉग करें।" : language === "te" ? "పిజి బిల్లులు, సహాయకుల జీతాలు మరియు కార్యాచరణ ఖర్చులను లాగ్ చేయండి." : "Log PG bills, helper salaries, and operational costs.",
        icon: <ExpenseIcon sx={{ fontSize: 28, color: "#f59e0b" }} />,
        color: "rgba(245, 158, 11, 0.08)",
        border: "rgba(245, 158, 11, 0.2)",
        textColor: "#f59e0b",
        path: "/expenses",
      },
      {
        title: language === "hi" ? "कर्मचारी उपस्थिति" : language === "te" ? "సిబ్బంది హాజరు" : "Staff Attendance",
        description: language === "hi" ? "रसोइया, चौकीदार की शिफ्ट उपस्थिति स्थिति की जांच करें।" : language === "te" ? "వంటవాడు, వాచ్‌మన్ షిఫ్ట్ హాజరు స్థితిని తనిఖీ చేయండి." : "Check cook, watchman shift attendance status.",
        icon: <ManagerIcon sx={{ fontSize: 28, color: "#06b6d4" }} />,
        color: "rgba(6, 182, 212, 0.08)",
        border: "rgba(6, 182, 212, 0.2)",
        textColor: "#06b6d4",
        path: "/staff",
      },
    ];

    return (
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {quickActions.map((action, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
            <motion.div
              whileHover={{ y: -6, scale: 1.01 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Card
                sx={{
                  borderRadius: 4,
                  border: "1px solid",
                  borderColor: "divider",
                  background: "rgba(255, 255, 255, 0.7)",
                  backdropFilter: "blur(12px)",
                  boxShadow: "0 4px 30px rgba(0, 0, 0, 0.02)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.08)",
                    borderColor: action.border.replace("0.2", "0.4"),
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1.5 }}>
                    <Avatar
                      sx={{
                        bgcolor: action.color,
                        width: 50,
                        height: 50,
                        borderRadius: 3.5,
                      }}
                    >
                      {action.icon}
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.1rem" }}>
                      {action.title}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ minHeight: 40, mb: 2, lineHeight: 1.5 }}>
                    {action.description}
                  </Typography>
                  <Button
                    fullWidth
                    variant="outlined"
                    size="small"
                    onClick={() => router.push(action.path)}
                    sx={{
                      borderRadius: 2.5,
                      textTransform: "none",
                      fontWeight: 700,
                      borderColor: action.border,
                      color: action.textColor,
                      "&:hover": {
                        bgcolor: action.color,
                        borderColor: action.textColor,
                      },
                    }}
                  >
                    {language === "hi" ? "त्वरित पहुँच" : language === "te" ? "త్వరిత యాక్సెస్" : "Quick Access"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    );
  }

  function renderSupportSection() {
    return (
      <Box sx={{ mt: 5 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
          {language === "hi" ? "प्लेटफ़ॉर्म सपोर्ट और फीडबैक" : language === "te" ? "ప్లాట్‌ఫారమ్ మద్దతు & అభిప్రాయం" : "Platform Support & Feedback"}
        </Typography>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Paper sx={{ p: 3, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                {language === "hi" ? "नया सपोर्ट टिकट सबमिट करें" : language === "te" ? "కొత్త మద్దతు టికెట్ సమర్పించండి" : "Submit a New Support Ticket"}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                {language === "hi"
                  ? "यदि आपको प्लेटफ़ॉर्म में कोई समस्या आ रही है, तो कृपया यहाँ विवरण लिखें। सुपर एडमिन इसे हल कर देंगे।"
                  : language === "te"
                  ? "మీరు ప్లాట్‌ఫారమ్‌లో ఏదైనా సమస్యను ఎదుర్కొంటే, దయచేసి వివరాలను ఇక్కడ రాయండి. సూపర్ అడ్మిన్ దానిని పరిష్కరిస్తారు."
                  : "If you are facing any issues with the platform, please write details here. The platform admin will resolve it."}
              </Typography>
              <form onSubmit={handleSupportSubmit}>
                <TextField
                  label={language === "hi" ? "शीर्षक / विषय *" : language === "te" ? "శీర్షిక / విషయం *" : "Title / Subject *"}
                  value={supportTitle}
                  onChange={(e) => setSupportTitle(e.target.value)}
                  fullWidth
                  required
                  size="small"
                  sx={{ mb: 2 }}
                />
                <TextField
                  label={language === "hi" ? "शिकायत का विवरण *" : language === "te" ? "ఫిర్యాదు వివరాలు *" : "Detailed Description *"}
                  value={supportDesc}
                  onChange={(e) => setSupportDesc(e.target.value)}
                  fullWidth
                  required
                  multiline
                  rows={4}
                  size="small"
                  sx={{ mb: 2.5 }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={submittingSupport}
                  sx={{ borderRadius: 2.5, textTransform: "none", fontWeight: 700 }}
                >
                  {submittingSupport
                    ? (language === "hi" ? "भेज रहा है..." : language === "te" ? "పంపుతోంది..." : "Submitting...")
                    : (language === "hi" ? "एडमिन को शिकायत भेजें" : language === "te" ? "అడ్మిన్‌కు పంపండి" : "Submit Ticket to Admin")}
                </Button>
              </form>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <Paper sx={{ p: 3, borderRadius: 4, border: "1px solid", borderColor: "divider", minHeight: 330, display: "flex", flexDirection: "column" }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                {language === "hi" ? "टिकट का इतिहास और स्थिति" : language === "te" ? "టికెట్ చరిత్ర & స్థితి" : "Ticket History & Status"}
              </Typography>
              {loadingSupport ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                  <CircularProgress size={30} />
                </Box>
              ) : supportComplaints.length > 0 ? (
                <TableContainer sx={{ flexGrow: 1, maxHeight: 320 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Ticket No</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Title</TableCell>
                        <TableCell sx={{ fontWeight: 700 }} align="center">Status</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Remarks</TableCell>
                        <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {supportComplaints.map((c) => {
                        const isResolved = c.status === "RESOLVED";
                        return (
                          <TableRow key={c.id} hover>
                            <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>{c.complaintNumber}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.title}</Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ display: "block", maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis" }}>
                                {c.description}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={c.status}
                                size="small"
                                color={isResolved ? "success" : c.status === "IN_PROGRESS" ? "warning" : "info"}
                                sx={{ fontWeight: 700, borderRadius: 1 }}
                              />
                            </TableCell>
                            <TableCell>
                              {c.resolutionNotes ? (
                                <Typography variant="body2" color="success.main" sx={{ fontWeight: 550 }}>
                                  {c.resolutionNotes}
                                </Typography>
                              ) : (
                                <Typography variant="caption" color="text.secondary">
                                  Awaiting resolution
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell align="center">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteSupportComplaint(c.id)}
                                title="Delete Ticket"
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ display: "flex", flexGrow: 1, alignItems: "center", justifyContent: "center", minHeight: 180 }}>
                  <Typography variant="body2" color="text.secondary">
                    No support tickets submitted yet.
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        <Snackbar
          open={supportSnackbar.open}
          autoHideDuration={6000}
          onClose={() => setSupportSnackbar({ ...supportSnackbar, open: false })}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert severity={supportSnackbar.severity} sx={{ width: "100%", borderRadius: 2 }}>
            {supportSnackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    );
  }
}