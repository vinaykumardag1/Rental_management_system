import React from "react";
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
          <KPIBlock title={language === "hi" ? "सक्रिय किरायेदार" : language === "te" ? "యాక్టివ్ టెనెంట్లు" : "Active Tenants"} value={summary.activeTenants || 0} caption={language === "hi" ? "चेक-इन किए गए निवासी" : language === "te" ? "నివాసితులు చెక్ ఇన్ చేసారు" : "Residents checked in"} icon={<PeopleIcon />} iconBg="success.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KPIBlock title={language === "hi" ? "प्रणाली अधिभोग" : language === "te" ? "సిస్టమ్ ఆక్యుపెన్సీ" : "System Occupancy"} value={`${summary.occupiedBeds || 0} / ${summary.totalBeds || 0}`} caption={`${summary.occupancyRate || 0}% ${language === "hi" ? "अधिभोग दर" : language === "te" ? "ఆక్యుపెన్సీ రేటు" : "Occupancy rate"}`} icon={<BedIcon />} iconBg="info.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.8 }}>
          <KPIBlock title={language === "hi" ? "मासिक राजस्व" : language === "te" ? "నెలవారీ రాబడి" : "Monthly Revenue"} value={`₹${(summary.rent?.collected || 0).toLocaleString()}`} caption={`${language === "hi" ? "इनवॉइस किया गया" : language === "te" ? "ఇన్‌వాయిస్ చేయబడింది" : "Invoiced"}: ₹${(summary.rent?.totalInvoiced || 0).toLocaleString()}`} icon={<IncomeIcon />} iconBg="success.light" valueColor="success.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.8 }}>
          <KPIBlock title={language === "hi" ? "प्रणाली व्यय" : language === "te" ? "సిస్టమ్ खर्च" : "System Expenses"} value={`₹${(summary.expenses?.monthly || 0).toLocaleString()}`} caption={language === "hi" ? "परिचालन परिव्यय" : language === "te" ? "కార్యాచరణ వ్యయం" : "Operational outflow"} icon={<ExpenseIcon />} iconBg="warning.light" valueColor="error.main" />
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
                <ListItemText primary={language === "hi" ? "प्रबंधक और कर्मचारी" : language === "te" ? "నిర్వాహకులు & సిబ్బంది" : "Managers & Staff"} secondary={language === "hi" ? "परिचालन संचालक" : language === "te" ? "కార్యాచరణ హ్యాండ్లర్లు" : "Operational handlers"} />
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
    </>
  );
}