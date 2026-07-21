import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Chip,
  TextField,
  FormControlLabel,
  Checkbox,
  FormGroup,
  Divider,
  Grid,
} from "@mui/material";
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  PersonAdd as AddIcon,
  Business as PropertyIcon,
  ArrowBack as BackIcon,
} from "@mui/icons-material";

import { useAuthStore } from "@/lib/store";

interface ManagerProps {
  id: string;
  name: string;
  email: string;
  phone?: string;
  managedPGs: Array<{ id: string; name: string }>;
}

interface ManageManagersDialogProps {
  open: boolean;
  onClose: () => void;
  managers: ManagerProps[];
  pgs: Array<{ id: string; name: string; address?: string }>;
  onAddManager: (form: any) => Promise<void>;
  onUpdateManager: (id: string, form: any) => Promise<void>;
  onDeleteManager: (id: string) => Promise<void>;
}

export default function ManageManagersDialog({
  open,
  onClose,
  managers,
  pgs,
  onAddManager,
  onUpdateManager,
  onDeleteManager,
}: ManageManagersDialogProps) {
  const { availablePGs } = useAuthStore();
  const [view, setView] = useState<"list" | "add" | "edit">("list");
  const [selectedManager, setSelectedManager] = useState<ManagerProps | null>(null);

  const displayPgs = React.useMemo(() => {
    if (pgs && pgs.length > 0) return pgs;
    return availablePGs.filter((p) => p.id !== "all");
  }, [pgs, availablePGs]);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [assignedPgIds, setAssignedPgIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setPhone("");
    setAssignedPgIds([]);
  };

  const handleOpenAdd = () => {
    resetForm();
    setView("add");
  };

  const handleOpenEdit = (mgr: ManagerProps) => {
    setSelectedManager(mgr);
    setName(mgr.name);
    setEmail(mgr.email);
    setPassword("");
    setPhone(mgr.phone || "");
    setAssignedPgIds(mgr.managedPGs.map((p) => p.id));
    setView("edit");
  };

  const handlePgToggle = (pgId: string) => {
    setAssignedPgIds((prev) =>
      prev.includes(pgId) ? prev.filter((id) => id !== pgId) : [...prev, pgId]
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (view === "add") {
        await onAddManager({ name, email, password, phone, assignedPgIds });
      } else if (view === "edit" && selectedManager) {
        await onUpdateManager(selectedManager.id, { name, email, phone, assignedPgIds });
      }
      setView("list");
      resetForm();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
      <DialogTitle sx={{ fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {view !== "list" && (
            <IconButton onClick={() => setView("list")} size="small" sx={{ mr: 1 }}>
              <BackIcon />
            </IconButton>
          )}
          {view === "list" && "Portfolio Managers"}
          {view === "add" && "Add New Manager"}
          {view === "edit" && `Edit Manager: ${selectedManager?.name}`}
        </Box>
        {view === "list" && (
          <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={handleOpenAdd} sx={{ borderRadius: 1.5 }}>
            Add Manager
          </Button>
        )}
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ minHeight: 350, p: 3 }}>
        {view === "list" ? (
          managers.length === 0 ? (
            <Box sx={{ py: 8, textAlignment: "center" }}>
              <Typography variant="body1" color="text.secondary">
                No managers hired yet. Managers can log in and manage specific properties on your behalf.
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Manager Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Contact Info</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Assigned Properties</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {managers.map((mgr) => (
                    <TableRow key={mgr.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{mgr.name}</TableCell>
                      <TableCell>
                        <Typography variant="body2">{mgr.email}</Typography>
                        <Typography variant="caption" color="text.secondary">{mgr.phone || "No phone"}</Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                          {mgr.managedPGs.map((pg) => (
                            <Chip
                              key={pg.id}
                              label={pg.name}
                              size="small"
                              variant="outlined"
                              icon={<PropertyIcon sx={{ fontSize: "14px !important" }} />}
                              sx={{ borderRadius: 1 }}
                            />
                          ))}
                          {mgr.managedPGs.length === 0 && (
                            <Typography variant="caption" color="error.main">No PGs assigned</Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
                          <IconButton size="small" color="primary" onClick={() => handleOpenEdit(mgr)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => onDeleteManager(mgr.id)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )
        ) : (
          /* Create or Edit Form */
          <Box component="form" onSubmit={handleFormSubmit}>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField required fullWidth type="email" label="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Grid>
              {view === "add" && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField required fullWidth type="password" label="Temporary Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </Grid>
              )}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </Grid>

              <Grid size={12}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                  Assign Properties / Location Access
                </Typography>
                {displayPgs.length === 0 ? (
                  <Typography variant="body2" color="error.main" sx={{ fontStyle: "italic", my: 1 }}>
                    No property locations found. Please create a property first.
                  </Typography>
                ) : (
                  <FormGroup sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1 }}>
                    {displayPgs.map((pg) => (
                      <FormControlLabel
                        key={pg.id}
                        control={
                          <Checkbox
                            checked={assignedPgIds.includes(pg.id)}
                            onChange={() => handlePgToggle(pg.id)}
                          />
                        }
                        label={pg.name}
                      />
                    ))}
                  </FormGroup>
                )}
                {assignedPgIds.length === 0 && (
                  <Typography variant="caption" color="error.main" sx={{ display: "block", mt: 1 }}>
                    * At least one property must be selected.
                  </Typography>
                )}
              </Grid>
            </Grid>

            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 4 }}>
              <Button onClick={() => setView("list")}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={submitting || assignedPgIds.length === 0}>
                {submitting ? "Saving..." : view === "add" ? "Create Manager" : "Save Changes"}
              </Button>
            </Box>
          </Box>
        )}
      </DialogContent>
      {view === "list" && (
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={onClose} variant="outlined">Close</Button>
        </DialogActions>
      )}
    </Dialog>
  );
}
