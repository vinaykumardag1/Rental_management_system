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
} from "@mui/material";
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
} from "@mui/icons-material";
import KPIBlock from "./KPIBlock";
import RevenueChart from "./RevenueChart";
import { useAuthStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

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
  const { setActivePg } = useAuthStore();
  const router = useRouter();

  const isGlobalPortfolio = stats?.properties !== undefined;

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
              Portfolio Overview
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
              Consolidated real-time operational aggregates across all properties.
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="primary"
            startIcon={<ManagerIcon />}
            onClick={onManageManagers}
            sx={{ borderRadius: 2.5, px: 3, py: 1, fontWeight: 700 }}
          >
            Manage Managers ({managers.length})
          </Button>
        </Box>

        {/* Smart Insights Panel */}
        {stats.insights && stats.insights.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
              <Typography component="span" sx={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", bgcolor: "warning.main" }} />
              Portfolio Insights & Actions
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
            <KPIBlock title="Total Tenants" value={stats?.tenants?.active || 0} caption="Across all PGs" icon={<PeopleIcon />} iconBg="primary.light" />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <KPIBlock
              title="Portfolio Occupancy"
              value={`${stats?.beds?.occupied || 0} / ${stats?.beds?.total || 0}`}
              caption={`${stats?.beds?.vacant || 0} Vacant Beds`}
              icon={<BedIcon />}
              iconBg="success.light"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <KPIBlock
              title="Collections"
              value={`₹${(stats?.rent?.collected || 0).toLocaleString()}`}
              caption={`Invoiced: ₹${(stats?.rent?.totalInvoiced || 0).toLocaleString()}`}
              icon={<IncomeIcon />}
              iconBg="info.light"
              valueColor="success.main"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <KPIBlock
              title="Unpaid Rent"
              value={`₹${(stats?.rent?.pending || 0).toLocaleString()}`}
              caption="Pending payments"
              icon={<IncomeIcon />}
              iconBg="error.light"
              valueColor="error.main"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <KPIBlock
              title="Est. Profit"
              value={`₹${(stats?.profitEstimate || 0).toLocaleString()}`}
              caption={`Expenses: ₹${(stats?.expenses?.monthly || 0).toLocaleString()}`}
              icon={<ExpenseIcon />}
              iconBg="warning.light"
            />
          </Grid>
        </Grid>

        {/* Property Cards Grid */}
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
          Properties & Locations Portfolio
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
                          REVENUE (COLLECTED)
                        </Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "success.main" }}>
                          ₹{pg.collected.toLocaleString()}
                        </Typography>
                      </Grid>
                      <Grid size={6}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          PENDING RENT
                        </Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "error.main" }}>
                          ₹{pg.pending.toLocaleString()}
                        </Typography>
                      </Grid>
                    </Grid>

                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          OCCUPANCY ({pg.occupied}/{pg.totalBeds} Beds)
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
                      <Chip label={`Complaints: ${pg.complaints}`} size="small" variant="outlined" color={pg.complaints > 0 ? "error" : "default"} sx={{ fontWeight: 600 }} />
                      <Chip label={`Vacant Beds: ${pg.vacant}`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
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
                      Open Dashboard
                    </Button>
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      <Button size="small" onClick={() => handlePropertyNavigate(pg.id, "/tenants")} sx={{ textTransform: "none", fontWeight: 600 }}>
                        Tenants
                      </Button>
                      <Button size="small" onClick={() => handlePropertyNavigate(pg.id, "/rooms")} sx={{ textTransform: "none", fontWeight: 600 }}>
                        Rooms
                      </Button>
                      <Button size="small" onClick={() => handlePropertyNavigate(pg.id, "/rent")} sx={{ textTransform: "none", fontWeight: 600 }}>
                        Finance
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
            <RevenueChart title="Portfolio Revenue vs Expenses (Last 6 Months)" data={stats?.chartData || []} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 3, height: "100%", borderRadius: 4, boxShadow: "0 4px 20px rgba(0,0,0,0.02)", border: "1px solid", borderColor: "divider" }}>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                Properties Performance List
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <TableContainer sx={{ maxHeight: 300 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Property</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>Occupancy</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Pending</TableCell>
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
          Most Used Features
        </Typography>
        {renderQuickActions()}
      </Box>
    );
  }

  // Standard Single-Property View Flow
  return (
    <>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title="Tenants" value={stats?.tenants?.active || 0} caption="Active Residents" icon={<PeopleIcon />} iconBg="primary.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KPIBlock title="Beds Occupied" value={`${stats?.beds?.occupied || 0} / ${stats?.beds?.total || 0}`} caption={`${stats?.beds?.vacant || 0} Vacant Beds`} icon={<BedIcon />} iconBg="success.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.8 }}>
          <KPIBlock title="Collected (Month)" value={`₹${stats?.rent?.collected || 0}`} caption={`Total Invoiced: ₹${stats?.rent?.totalInvoiced || 0}`} icon={<IncomeIcon />} iconBg="info.light" valueColor="success.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KPIBlock title="Pending Rent" value={`₹${stats?.rent?.pending || 0}`} caption="Outstanding Collections" icon={<IncomeIcon />} iconBg="error.light" valueColor="error.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KPIBlock title="Expenses (Month)" value={`₹${stats?.expenses?.monthly || 0}`} caption="Utility & Kitchen Outflow" icon={<ExpenseIcon />} iconBg="warning.light" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <RevenueChart title="Revenue vs Expenses (Last 6 Months)" data={stats?.chartData || []} />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3, height: "100%", borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Operation Metrics</Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3.5, mt: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: "error.main", width: 44, height: 44 }}><ComplaintIcon /></Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{stats?.complaints?.active || 0} Active Complaints</Typography>
                  <Typography variant="caption" color="text.secondary">Requires immediate staff assignment</Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: "primary.main", width: 44, height: 44 }}><PeopleIcon /></Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{stats?.visitors?.today || 0} Visitors Today</Typography>
                  <Typography variant="caption" color="text.secondary">Registered gate entries today</Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: "success.main", width: 44, height: 44 }}><PeopleIcon /></Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{stats?.tenants?.pendingApprovals || 0} Pending Join Requests</Typography>
                  <Typography variant="caption" color="text.secondary">Awaiting room and bed allocation</Typography>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Most Used Features */}
      <Typography variant="h6" sx={{ fontWeight: 800, mt: 5, mb: 2 }}>
        Most Used Features
      </Typography>
      {renderQuickActions()}
    </>
  );

  function renderQuickActions() {
    const quickActions = [
      {
        title: "Room Manager",
        description: "Check room allocations, vacancies, and edit configurations.",
        icon: <RoomIcon sx={{ fontSize: 28, color: "#4f46e5" }} />,
        color: "rgba(79, 70, 229, 0.08)",
        border: "rgba(79, 70, 229, 0.2)",
        textColor: "#4f46e5",
        path: "/rooms",
      },
      {
        title: "Record Rent",
        description: "Record CASH/UPI rent payments and manage ledgers.",
        icon: <IncomeIcon sx={{ fontSize: 28, color: "#10b981" }} />,
        color: "rgba(16, 185, 129, 0.08)",
        border: "rgba(16, 185, 129, 0.2)",
        textColor: "#10b981",
        path: "/rent",
      },
      {
        title: "WhatsApp Alerts",
        description: "Send automated alerts and AI custom reminders.",
        icon: <WhatsAppIcon sx={{ fontSize: 28, color: "#22c55e" }} />,
        color: "rgba(34, 197, 94, 0.08)",
        border: "rgba(34, 197, 94, 0.2)",
        textColor: "#22c55e",
        path: "/whatsapp",
      },
      {
        title: "Support Tickets",
        description: "Raise resident complaints and track maintenance.",
        icon: <ComplaintIcon sx={{ fontSize: 28, color: "#ef4444" }} />,
        color: "rgba(239, 68, 68, 0.08)",
        border: "rgba(239, 68, 68, 0.2)",
        textColor: "#ef4444",
        path: "/complaints",
      },
      {
        title: "Track Expenses",
        description: "Log PG bills, helper salaries, and operational costs.",
        icon: <ExpenseIcon sx={{ fontSize: 28, color: "#f59e0b" }} />,
        color: "rgba(245, 158, 11, 0.08)",
        border: "rgba(245, 158, 11, 0.2)",
        textColor: "#f59e0b",
        path: "/expenses",
      },
      {
        title: "Staff Attendance",
        description: "Check cook, watchman shift attendance status.",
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
                    Quick Access
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    );
  }
}