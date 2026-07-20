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

  return (
    <>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: "-0.5px", mb: 1 }}>
          Executive System Overview
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          Master administrative statistics and property details across the entire system.
        </Typography>
      </Box>

      {/* KPI Stats Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title="Properties (PGs)" value={summary.totalPGs || 0} caption="Registered properties" icon={<PropertyIcon />} iconBg="primary.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <KPIBlock title="Active Tenants" value={summary.activeTenants || 0} caption="Residents checked in" icon={<PeopleIcon />} iconBg="success.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KPIBlock title="System Occupancy" value={`${summary.occupiedBeds || 0} / ${summary.totalBeds || 0}`} caption={`${summary.occupancyRate || 0}% Occupancy rate`} icon={<BedIcon />} iconBg="info.light" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.8 }}>
          <KPIBlock title="Monthly Revenue" value={`₹${(summary.rent?.collected || 0).toLocaleString()}`} caption={`Invoiced: ₹${(summary.rent?.totalInvoiced || 0).toLocaleString()}`} icon={<IncomeIcon />} iconBg="success.light" valueColor="success.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.8 }}>
          <KPIBlock title="System Expenses" value={`₹${(summary.expenses?.monthly || 0).toLocaleString()}`} caption="Operational outflow" icon={<ExpenseIcon />} iconBg="warning.light" valueColor="error.main" />
        </Grid>
      </Grid>

      {/* Analytics and System Metrics Chart Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <RevenueChart title="Global Revenue vs Expenses (Last 6 Months)" data={chartData} />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3, height: "100%", borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 650, mb: 2 }}>System Metrics & Roles</Typography>
            <Divider sx={{ mb: 2 }} />
            <List sx={{ mt: 1 }}>
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "primary.main", mr: 2 }}><AdminIcon /></Avatar>
                <ListItemText primary="Super Admins" secondary="Platform administration" />
                <Chip label={userBreakdown.SUPER_ADMIN || 0} size="small" color="primary" variant="outlined" />
              </ListItem>
              <Divider component="li" />
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "success.main", mr: 2 }}><OwnerIcon /></Avatar>
                <ListItemText primary="PG Owners" secondary="Landlords & hosts" />
                <Chip label={userBreakdown.PG_OWNER || 0} size="small" color="success" variant="outlined" />
              </ListItem>
              <Divider component="li" />
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "info.main", mr: 2 }}><StaffIcon /></Avatar>
                <ListItemText primary="Managers & Staff" secondary="Operational handlers" />
                <Chip label={(userBreakdown.MANAGER || 0) + (userBreakdown.STAFF || 0)} size="small" color="info" variant="outlined" />
              </ListItem>
              <Divider component="li" />
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "secondary.main", mr: 2 }}><VisitorIcon /></Avatar>
                <ListItemText primary="Tenants" secondary="System active residents" />
                <Chip label={userBreakdown.TENANT || 0} size="small" color="secondary" variant="outlined" />
              </ListItem>
              <Divider component="li" />
              <ListItem sx={{ px: 0, py: 1.5 }}>
                <Avatar sx={{ bgcolor: "error.main", mr: 2 }}><ComplaintIcon /></Avatar>
                <ListItemText primary="Active Complaints" secondary="Open system-wide support issues" />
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
          PG Owners & Subscription Plans
        </Typography>
        <Divider sx={{ mb: 3 }} />
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ bgcolor: "action.hover" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Owner Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Email Address</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Subscription Plan</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>PG Properties</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Tenants Limit</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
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
                        Ends: {owner.subscription ? new Date(owner.subscription.endDate).toLocaleDateString() : "N/A"}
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
                          {limitReached ? "Max PGs Reached" : "Add Location"}
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          color={isActive ? "error" : "success"}
                          onClick={() => onToggleAccountStatus(owner.id, owner.status)}
                          sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 700, minWidth: 100 }}
                        >
                          {isActive ? "Deactivate" : "Activate"}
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