"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { Box, CircularProgress, Alert, Snackbar } from "@mui/material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

// Subcomponents architecture modular separation layers
import SuperAdminOverview from "@/components/dashboard/SuperAdminOverview";
import RegularUserOverview from "@/components/dashboard/RegularUserOverview";
import PGAccountDialog from "@/components/dashboard/PGAccountDialog";
import AddPropertyDialog from "@/components/dashboard/AddPropertyDialog";
import ManageManagersDialog from "@/components/dashboard/ManageManagersDialog";

const INITIAL_FORM_STATE = {
  ownerName: "", ownerEmail: "", ownerPassword: "", ownerPhone: "",
  maxPGs: 2, maxTenants: 100, pgName: "", pgAddress: "", pgPhone: "", pgDescription: "",
  foodCharges: 0, electricityRate: 0, waterRate: 0, maintenanceRate: 0, depositAmount: 0,
  smtpHost: "", smtpPort: "587", smtpUser: "", smtpPass: "", smtpFrom: "",
  allowedFeatures: ["WHATSAPP", "STAFF_MANAGEMENT"],
};

export default function DashboardPage() {
  const { activePg, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [adminStats, setAdminStats] = useState<any>(null);
  const [pgAccounts, setPgAccounts] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  // Dialog State controls
  const [createOpen, setCreateOpen] = useState(false);
  const [createTab, setCreateTab] = useState(0);
  const [createForm, setCreateForm] = useState(INITIAL_FORM_STATE);
  const [createSubmitting, setCreateSubmitting] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editTab, setEditTab] = useState(0);
  const [editForm, setEditForm] = useState({ ...INITIAL_FORM_STATE, ownerId: "", pgId: "" });
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Add Property State
  const [addPgOpen, setAddPgOpen] = useState(false);
  const [addPgTab, setAddPgTab] = useState(0);
  const [addPgOwnerId, setAddPgOwnerId] = useState("");
  const [addPgForm, setAddPgForm] = useState({
    pgName: "", pgPhone: "", pgAddress: "", pgDescription: "",
    foodCharges: 0, electricityRate: 0, waterRate: 0, maintenanceRate: 0, depositAmount: 0,
    smtpHost: "", smtpPort: "587", smtpUser: "", smtpPass: "", smtpFrom: "",
  });
  const [addPgSubmitting, setAddPgSubmitting] = useState(false);

  // Manage Managers State
  const [managersOpen, setManagersOpen] = useState(false);
  const [managers, setManagers] = useState<any[]>([]);
  const [ownerPgs, setOwnerPgs] = useState<any[]>([]);

  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isSuperAdmin) {
        const [adminDashRes, accountsRes] = await Promise.all([
          api.get("/admin/dashboard"),
          api.get("/admin/pg-accounts"),
        ]);
        setAdminStats(adminDashRes.data);
        setPgAccounts(accountsRes.data);
      } else {
        if (!activePg?.id) return;
        const [userDashRes, managersRes] = await Promise.all([
          api.get(`/pg/${activePg.id}/dashboard`),
          api.get("/owner/managers").catch(() => null),
        ]);
        setStats(userDashRes.data);
        if (managersRes && managersRes.data) {
          setManagers(managersRes.data.managers || []);
          setOwnerPgs(managersRes.data.pgs || []);
        }
      }
    } catch (err) {
      setError("Failed to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [activePg?.id, isSuperAdmin]);

  const handleOpenEdit = (pg: any) => {
    const account = pgAccounts.find((acc) => acc.pgs.some((p: any) => p.id === pg.id));
    if (!account) return;
    const pgDetails = account.pgs.find((p: any) => p.id === pg.id);

    setEditForm({
      ownerId: account.id,
      ownerName: account.name,
      ownerEmail: account.email,
      ownerPhone: account.phone || "",
      ownerPassword: "",
      maxPGs: account.subscription?.maxPGs || 2,
      maxTenants: account.subscription?.maxTenants || 100,
      pgId: pgDetails.id,
      pgName: pgDetails.name,
      pgAddress: pgDetails.address,
      pgPhone: pgDetails.phone,
      pgDescription: pgDetails.description || "",
      foodCharges: pgDetails.foodCharges || 0,
      electricityRate: pgDetails.electricityRate || 0,
      waterRate: pgDetails.waterRate || 0,
      maintenanceRate: pgDetails.maintenanceRate || 0,
      depositAmount: pgDetails.depositAmount || 0,
      smtpHost: pgDetails.smtp?.host || "",
      smtpPort: pgDetails.smtp?.port || "587",
      smtpUser: pgDetails.smtp?.user || "",
      smtpPass: pgDetails.smtp?.pass || "",
      smtpFrom: pgDetails.smtp?.from || "",
      allowedFeatures: pgDetails.allowedFeatures || ["WHATSAPP", "STAFF_MANAGEMENT"],
    });
    setEditTab(0);
    setEditOpen(true);
  };

  const handleOpenAddProperty = (ownerId: string) => {
    setAddPgOwnerId(ownerId);
    setAddPgForm({
      pgName: "", pgPhone: "", pgAddress: "", pgDescription: "",
      foodCharges: 0, electricityRate: 0, waterRate: 0, maintenanceRate: 0, depositAmount: 0,
      smtpHost: "", smtpPort: "587", smtpUser: "", smtpPass: "", smtpFrom: "",
    });
    setAddPgTab(0);
    setAddPgOpen(true);
  };

  const handleAddPgSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddPgSubmitting(true);
    try {
      await api.post(`/admin/pg-accounts/${addPgOwnerId}/pg`, addPgForm);
      setAddPgOpen(false);
      setSnackbar({ open: true, message: "Property registered successfully under Owner!", severity: "success" });
      fetchDashboardData();
    } catch (err: any) {
      setSnackbar({ open: true, message: err.response?.data?.error || "Registration failure.", severity: "error" });
    } finally {
      setAddPgSubmitting(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateSubmitting(true);
    try {
      await api.post("/admin/pg-accounts", createForm);
      setCreateOpen(false);
      setSnackbar({ open: true, message: "PG Registered successfully!", severity: "success" });
      fetchDashboardData();
    } catch (err: any) {
      setSnackbar({ open: true, message: err.response?.data?.error || "Registration failure.", severity: "error" });
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditSubmitting(true);
    try {
      await api.put(`/admin/pg-accounts/${editForm.ownerId}`, editForm);
      setEditOpen(false);
      setSnackbar({ open: true, message: "PG Details updated smoothly!", severity: "success" });
      fetchDashboardData();
    } catch (err: unknown) {
      setSnackbar({ open: true, message: (err as { response?: { data?: { error?: string } } }).response?.data?.error || "Update operation error.", severity: "error" });
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteAccount = async (pg: { id?: string | number } | null | undefined) => {
    const account = pgAccounts.find((acc: any) => acc.pgs.some((p: { id?: string | number }) => p.id === pg?.id));
    if (!account) return;
    if (!window.confirm("Are you sure you want to delete this owner and all their properties?")) return;

    try {
      await api.delete(`/admin/pg-accounts/${account.id}`);
      setSnackbar({ open: true, message: "Account deleted successfully.", severity: "success" });
      fetchDashboardData();
    } catch (err: any) {
      setSnackbar({ open: true, message: "Failed deletion execution runtime context.", severity: "error" });
    }
  };

  const handleToggleAccountStatus = async (ownerId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      const response = await api.patch(`/admin/pg-accounts/${ownerId}`, { status: nextStatus });
      setSnackbar({ open: true, message: response.data.message, severity: "success" });
      fetchDashboardData();
    } catch (err: any) {
      setSnackbar({ open: true, message: err.response?.data?.error || "Status update failed.", severity: "error" });
    }
  };

  // Landlord Manager actions
  const handleOpenManagers = async () => {
    setManagersOpen(true);
    try {
      const res = await api.get("/owner/managers");
      if (res && res.data) {
        setManagers(res.data.managers || []);
        setOwnerPgs(res.data.pgs || []);
      }
    } catch (e) {
      console.error("Failed to load manager details:", e);
    }
  };

  const handleAddManager = async (form: any) => {
    await api.post("/owner/managers", form);
    setSnackbar({ open: true, message: "Manager created and assigned successfully!", severity: "success" });
    fetchDashboardData();
  };

  const handleUpdateManager = async (managerId: string, form: any) => {
    await api.put(`/owner/managers/${managerId}`, form);
    setSnackbar({ open: true, message: "Manager reassignments saved successfully!", severity: "success" });
    fetchDashboardData();
  };

  const handleDeleteManager = async (managerId: string) => {
    if (!window.confirm("Are you sure you want to delete this manager?")) return;
    await api.delete(`/owner/managers/${managerId}`);
    setSnackbar({ open: true, message: "Manager removed successfully.", severity: "success" });
    fetchDashboardData();
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ display: "flex", height: "60vh", alignItems: "center", justifyContent: "center" }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {error && <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>{error}</Alert>}

      {isSuperAdmin ? (
        <SuperAdminOverview
          adminStats={adminStats}
          ownerAccounts={pgAccounts}
          onOpenCreate={() => { setCreateForm(INITIAL_FORM_STATE); setCreateTab(0); setCreateOpen(true); }}
          onOpenEdit={handleOpenEdit}
          onDeleteAccount={handleDeleteAccount}
          onAddProperty={handleOpenAddProperty}
          onToggleAccountStatus={handleToggleAccountStatus}
        />
      ) : !activePg?.id ? (
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            Welcome, {user?.name}! Please create your first PG property under settings/rooms to view your dashboard.
          </Alert>
        </Box>
      ) : (
        <RegularUserOverview
          stats={stats}
          managers={managers}
          pgs={ownerPgs}
          onManageManagers={handleOpenManagers}
        />
      )}

      {/* Shared Platform Modals Container Layout */}
      <PGAccountDialog open={createOpen} onClose={() => setCreateOpen(false)} title="Create New PG Account & Owner" tabValue={createTab} onTabChange={setCreateTab} formState={createForm} onFormChange={setCreateForm} onSubmit={handleCreateSubmit} submitting={createSubmitting} />
      <PGAccountDialog open={editOpen} onClose={() => setEditOpen(false)} title="Manage PG Account & Property" tabValue={editTab} onTabChange={editTab => setEditTab(editTab)} formState={editForm} onFormChange={setEditForm} onSubmit={handleEditSubmit} submitting={editSubmitting} isEditMode={true} />
      
      <AddPropertyDialog open={addPgOpen} onClose={() => setAddPgOpen(false)} title="Add Property to Existing Owner" tabValue={addPgTab} onTabChange={setAddPgTab} formState={addPgForm} onFormChange={setAddPgForm} onSubmit={handleAddPgSubmit} submitting={addPgSubmitting} />

      <ManageManagersDialog
        open={managersOpen}
        onClose={() => setManagersOpen(false)}
        managers={managers}
        pgs={ownerPgs}
        onAddManager={handleAddManager}
        onUpdateManager={handleUpdateManager}
        onDeleteManager={handleDeleteManager}
      />

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} variant="filled" sx={{ width: "100%", borderRadius: 2 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
}