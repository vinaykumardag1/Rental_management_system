import React from "react";
import { Grid, Paper, Typography, Divider, Box, Avatar } from "@mui/material";
import {
  People as PeopleIcon,
  Bed as BedIcon,
  MonetizationOn as IncomeIcon,
  LocalAtm as ExpenseIcon,
  ReportProblem as ComplaintIcon,
} from "@mui/icons-material";
import KPIBlock from "./KPIBlock";
import RevenueChart from "./RevenueChart";

interface RegularUserOverviewProps {
  stats: any;
}

export default function RegularUserOverview({ stats }: RegularUserOverviewProps) {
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
    </>
  );
}