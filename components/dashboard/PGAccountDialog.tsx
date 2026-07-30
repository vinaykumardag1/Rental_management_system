import React from "react";
import { Dialog, DialogTitle, Box, Tabs, Tab, DialogContent, Grid, TextField, DialogActions, Button, Typography } from "@mui/material";
import { PLATFORM_FEATURES } from "@/lib/features";

interface PGAccountDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  tabValue: number;
  onTabChange: (val: number) => void;
  formState: any;
  onFormChange: (updatedState: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  isEditMode?: boolean;
}

export default function PGAccountDialog({
  open,
  onClose,
  title,
  tabValue,
  onTabChange,
  formState,
  onFormChange,
  onSubmit,
  submitting,
  isEditMode = false
}: PGAccountDialogProps) {
  
  const updateField = (field: string, value: any) => {
    onFormChange({ ...formState, [field]: value });
  };

  const handleFeatureToggle = (featureId: string) => {
    const currentFeatures = formState.allowedFeatures || [];
    let updatedFeatures: string[];
    if (currentFeatures.includes(featureId)) {
      updatedFeatures = currentFeatures.filter((f: string) => f !== featureId);
    } else {
      updatedFeatures = [...currentFeatures, featureId];
    }
    onFormChange({ ...formState, allowedFeatures: updatedFeatures });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>{title}</DialogTitle>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tabValue}
          onChange={(_, val) => onTabChange(val)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          <Tab label={isEditMode ? "1. Owner Profile" : "1. Owner Credentials"} />
          <Tab label="2. Subscription Limits" />
          <Tab label="3. PG Property Details" />
          <Tab label="4. SMTP Config" />
          <Tab label="5. Feature Permissions" />
        </Tabs>
      </Box>
      <form onSubmit={onSubmit}>
        <DialogContent sx={{ minHeight: 350, py: 3 }}>
          {tabValue === 0 && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                  Modify owner authorization and contact profiles.
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth label="Owner Full Name" value={formState.ownerName} onChange={(e) => updateField("ownerName", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth type="email" label="Login Email Address" value={formState.ownerEmail} onChange={(e) => updateField("ownerEmail", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth type="password" label={isEditMode ? "New Login Password (Leave blank to keep)" : "Login Password"} required={!isEditMode} value={formState.ownerPassword} onChange={(e) => updateField("ownerPassword", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth label="Owner Phone Number" value={formState.ownerPhone} onChange={(e) => updateField("ownerPhone", e.target.value)} />
              </Grid>
            </Grid>
          )}

          {tabValue === 1 && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth type="number" label="Max PGs Allowed" value={formState.maxPGs} onChange={(e) => updateField("maxPGs", Number(e.target.value))} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth type="number" label="Max Tenants Allowed" value={formState.maxTenants} onChange={(e) => updateField("maxTenants", Number(e.target.value))} />
              </Grid>
            </Grid>
          )}

          {tabValue === 2 && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth label="PG Property Name" value={formState.pgName} onChange={(e) => updateField("pgName", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth label="PG Contact Phone" value={formState.pgPhone} onChange={(e) => updateField("pgPhone", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField required fullWidth label="PG Property Address" value={formState.pgAddress} onChange={(e) => updateField("pgAddress", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField fullWidth multiline rows={2} label="PG Description (Optional)" value={formState.pgDescription} onChange={(e) => updateField("pgDescription", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth type="number" label="Base Food Charges (Monthly)" value={formState.foodCharges} onChange={(e) => updateField("foodCharges", Number(e.target.value))} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth type="number" label="Electricity Rate (per Unit)" value={formState.electricityRate} onChange={(e) => updateField("electricityRate", Number(e.target.value))} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth type="number" label="Base Water Rate (Monthly)" value={formState.waterRate} onChange={(e) => updateField("waterRate", Number(e.target.value))} />
              </Grid>
            </Grid>
          )}

          {tabValue === 3 && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 8 }}>
                <TextField fullWidth label="SMTP Server Host" value={formState.smtpHost} onChange={(e) => updateField("smtpHost", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth label="SMTP Server Port" value={formState.smtpPort} onChange={(e) => updateField("smtpPort", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth label="SMTP Login User" value={formState.smtpUser} onChange={(e) => updateField("smtpUser", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth type="password" label="SMTP Password" value={formState.smtpPass} onChange={(e) => updateField("smtpPass", e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField fullWidth label="SMTP Sender Address" value={formState.smtpFrom} onChange={(e) => updateField("smtpFrom", e.target.value)} />
              </Grid>
            </Grid>
          )}

          {tabValue === 4 && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                  Configure platform feature flags for this PG property. Deselected features will be completely disabled for this property.
                </Typography>
              </Grid>
              {PLATFORM_FEATURES.map((feature) => {
                const isChecked = (formState.allowedFeatures || []).includes(feature.id);
                return (
                  <Grid size={{ xs: 12 }} key={feature.id}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: isChecked ? "primary.main" : "divider",
                        bgcolor: isChecked ? "action.hover" : "transparent",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 2,
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          borderColor: "primary.main",
                          bgcolor: "action.hover",
                        },
                      }}
                      onClick={() => handleFeatureToggle(feature.id)}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by box click
                        style={{ marginTop: 4, cursor: "pointer", transform: "scale(1.2)" }}
                      />
                      <Box sx={{ ml: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: isChecked ? "primary.main" : "text.primary" }}>
                          {feature.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          {feature.description}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={onClose}>Cancel</Button>
          {tabValue > 0 && <Button onClick={() => onTabChange(tabValue - 1)}>Back</Button>}
          {tabValue < 4 ? (
            <Button variant="outlined" onClick={() => onTabChange(tabValue + 1)}>Next</Button>
          ) : (
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? "Processing..." : isEditMode ? "Save Changes" : "Create Account"}
            </Button>
          )}
        </DialogActions>
      </form>
    </Dialog>
  );
}