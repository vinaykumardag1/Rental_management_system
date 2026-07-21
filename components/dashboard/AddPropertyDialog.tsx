import React from "react";
import { Dialog, DialogTitle, Box, Tabs, Tab, DialogContent, Grid, TextField, DialogActions, Button, Typography } from "@mui/material";

interface AddPropertyDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  tabValue: number;
  onTabChange: (val: number) => void;
  formState: any;
  onFormChange: (updatedState: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
}

export default function AddPropertyDialog({
  open,
  onClose,
  title,
  tabValue,
  onTabChange,
  formState,
  onFormChange,
  onSubmit,
  submitting
}: AddPropertyDialogProps) {
  
  const updateField = (field: string, value: any) => {
    onFormChange({ ...formState, [field]: value });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper" slotProps={{ paper: { sx: { borderRadius: 3, m: { xs: 1.5, sm: 2 } } } }}>
      <DialogTitle sx={{ fontWeight: 700, pb: 1, px: { xs: 2, sm: 3 } }}>{title}</DialogTitle>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs value={tabValue} onChange={(_, val) => onTabChange(val)} variant="scrollable" scrollButtons="auto" sx={{ px: { xs: 1, sm: 2 } }}>
          <Tab label="1. Property Details" />
          <Tab label="2. SMTP Configuration" />
        </Tabs>
      </Box>
      <form onSubmit={onSubmit}>
        <DialogContent sx={{ minHeight: 320, py: 3, px: { xs: 2, sm: 3 } }}>
          {tabValue === 0 && (
            <Grid container spacing={2}>
              <Grid size={12}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                  Register another property in a different area or city.
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth label="Property Name" value={formState.pgName || ""} onChange={(e) => updateField("pgName", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth label="Contact Phone" value={formState.pgPhone || ""} onChange={(e) => updateField("pgPhone", e.target.value)} />
              </Grid>
              <Grid size={12}>
                <TextField required fullWidth label="Property Address / Location" value={formState.pgAddress || ""} onChange={(e) => updateField("pgAddress", e.target.value)} />
              </Grid>
              <Grid size={12}>
                <TextField fullWidth multiline rows={2} label="Description (Optional)" value={formState.pgDescription || ""} onChange={(e) => updateField("pgDescription", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth type="number" label="Base Food Charges (Monthly)" value={formState.foodCharges || 0} onChange={(e) => updateField("foodCharges", Number(e.target.value))} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth type="number" label="Electricity Rate (per Unit)" value={formState.electricityRate || 0} onChange={(e) => updateField("electricityRate", Number(e.target.value))} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth type="number" label="Base Water Rate (Monthly)" value={formState.waterRate || 0} onChange={(e) => updateField("waterRate", Number(e.target.value))} />
              </Grid>
            </Grid>
          )}

          {tabValue === 1 && (
            <Grid container spacing={2}>
              <Grid size={12}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                  Configure email sender options for this property.
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 8 }}>
                <TextField fullWidth label="SMTP Server Host" value={formState.smtpHost || ""} onChange={(e) => updateField("smtpHost", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth label="SMTP Server Port" value={formState.smtpPort || "587"} onChange={(e) => updateField("smtpPort", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth label="SMTP Login User" value={formState.smtpUser || ""} onChange={(e) => updateField("smtpUser", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth type="password" label="SMTP Password" value={formState.smtpPass || ""} onChange={(e) => updateField("smtpPass", e.target.value)} />
              </Grid>
              <Grid size={12}>
                <TextField fullWidth label="SMTP Sender Address" value={formState.smtpFrom || ""} onChange={(e) => updateField("smtpFrom", e.target.value)} />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={onClose}>Cancel</Button>
          {tabValue > 0 && <Button onClick={() => onTabChange(tabValue - 1)}>Back</Button>}
          {tabValue < 1 ? (
            <Button variant="outlined" onClick={() => onTabChange(tabValue + 1)}>Next</Button>
          ) : (
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? "Adding Property..." : "Add Property"}
            </Button>
          )}
        </DialogActions>
      </form>
    </Dialog>
  );
}
