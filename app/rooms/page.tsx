"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import QRInviteDialog from "@/components/QRInviteDialog";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  Paper,
  Alert,
  Divider,
  IconButton,
  Tooltip,
  LinearProgress,
} from "@mui/material";
import {
  Add as AddIcon,
  MeetingRoom as RoomIcon,
  Bed as BedIcon,
  CloudUpload as ImportIcon,
  FileDownload as ExportIcon,
  QrCode as QrCodeIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  GridOn as GridIcon,
  Layers as FloorIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Dashboard as DashboardIcon,
  Hotel as HotelIcon,
  FilterList as FilterIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

export default function RoomsPage() {
  const router = useRouter();
  const { activePg, user } = useAuthStore();
  const isManagement = user?.role === "PG_OWNER" || user?.role === "MANAGER" || user?.role === "SUPER_ADMIN";
  const [loading, setLoading] = useState(true);
  const [floors, setFloors] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog State
  const [open, setOpen] = useState(false);
  const [floorNumber, setFloorNumber] = useState(1);
  const [roomNumber, setRoomNumber] = useState("");
  const [type, setType] = useState("Double Sharing");
  const [rentAmount, setRentAmount] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [maintenanceAmount, setMaintenanceAmount] = useState("");
  const [bedCount, setBedCount] = useState(2);
  const [submitting, setSubmitting] = useState(false);

  // Edit Room State
  const [editOpen, setEditOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [editFloorNumber, setEditFloorNumber] = useState(1);
  const [editRoomNumber, setEditRoomNumber] = useState("");
  const [editType, setEditType] = useState("Double Sharing");
  const [editRentAmount, setEditRentAmount] = useState("");
  const [editDepositAmount, setEditDepositAmount] = useState("");
  const [editMaintenanceAmount, setEditMaintenanceAmount] = useState("");
  const [editBedCount, setEditBedCount] = useState(2);
  const [editBeds, setEditBeds] = useState<any[]>([]);
  const [updating, setUpdating] = useState(false);

  // Delete Room State
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingRoom, setDeletingRoom] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  // Room Invite Dialog State
  const [roomInviteOpen, setRoomInviteOpen] = useState(false);
  const [inviteRoom, setInviteRoom] = useState<any>(null);
  const [roomInviteUrl, setRoomInviteUrl] = useState("");

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [sharingFilter, setSharingFilter] = useState("All");
  const [occupancyFilter, setOccupancyFilter] = useState("All");
  const [floorFilter, setFloorFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"floor" | "grid">("floor");

  const fetchRooms = async () => {
    if (!activePg?.id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/pg/${activePg.id}/rooms`);
      setFloors(response.data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch rooms and beds data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [activePg?.id]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setRoomNumber("");
    setRentAmount("");
    setDepositAmount("");
    setMaintenanceAmount("");
    setBedCount(2);
  };

  const handleEditClick = (room: any) => {
    setEditingRoomId(room.id);
    setEditFloorNumber(room.floorNumber || 1);
    setEditRoomNumber(room.number);
    setEditType(room.type);
    setEditRentAmount(room.rentAmount.toString());
    setEditDepositAmount(room.depositAmount?.toString() || "");
    setEditMaintenanceAmount(room.maintenanceAmount?.toString() || "");
    setEditBedCount(room.beds?.length || 0);
    setEditBeds(room.beds ? room.beds.map((b: any) => ({ ...b })) : []);
    setEditOpen(true);
  };

  const handleEditBedCountChange = (newCount: number) => {
    setEditBedCount(newCount);
    if (newCount > editBeds.length) {
      const diff = newCount - editBeds.length;
      const updatedBeds = [...editBeds];
      const existingSuffixes = new Set(updatedBeds.map(b => b.number.replace(`${editRoomNumber}-`, "")));
      let charCode = 65;
      for (let i = 0; i < diff; i++) {
        let suffix = "";
        while (suffix === "") {
          const letter = String.fromCharCode(charCode);
          const candidate = `${editRoomNumber}-${letter}`;
          if (!existingSuffixes.has(letter) && !updatedBeds.some(b => b.number === candidate)) {
            suffix = letter;
          }
          charCode++;
        }
        updatedBeds.push({
          id: `temp-${Date.now()}-${i}`,
          number: `${editRoomNumber}-${suffix}`,
          status: "VACANT",
          isTemp: true,
        });
      }
      setEditBeds(updatedBeds);
    } else if (newCount < editBeds.length) {
      const toRemove = editBeds.length - newCount;
      const updatedBeds = [...editBeds];
      let removed = 0;
      for (let i = updatedBeds.length - 1; i >= 0; i--) {
        if (removed >= toRemove) break;
        const bed = updatedBeds[i];
        const isOccupied = bed.status === "OCCUPIED" || bed.tenant;
        if (!isOccupied) {
          updatedBeds.splice(i, 1);
          removed++;
        }
      }
      setEditBeds(updatedBeds);
      setEditBedCount(updatedBeds.length);
    }
  };

  const handleUpdateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id || !editingRoomId) return;
    setUpdating(true);
    setError(null);

    try {
      await api.put(`/pg/${activePg.id}/rooms/${editingRoomId}`, {
        floorNumber: Number(editFloorNumber),
        roomNumber: editRoomNumber,
        type: editType,
        rentAmount: Number(editRentAmount),
        depositAmount: Number(editDepositAmount || 0),
        maintenanceAmount: Number(editMaintenanceAmount || 0),
        bedCount: Number(editBedCount),
        beds: editBeds.map(b => ({
          id: b.id,
          number: b.number,
          status: b.status
        })),
      });
      setEditOpen(false);
      fetchRooms();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to update room.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteClick = (room: any) => {
    setDeletingRoom(room);
    setDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!activePg?.id || !deletingRoom) return;
    setDeleting(true);
    setError(null);

    try {
      await api.delete(`/pg/${activePg.id}/rooms/${deletingRoom.id}`);
      setDeleteOpen(false);
      setDeletingRoom(null);
      fetchRooms();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to delete room.");
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleRoomInvite = async (room: any) => {
    if (!activePg?.id) return;
    try {
      const response = await api.post(`/pg/${activePg.id}/register-link`);
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const finalUrl = `${origin}/register/${response.data.code}?roomId=${room.id}&roomNumber=${room.number}`;
      setRoomInviteUrl(finalUrl);
      setInviteRoom(room);
      setRoomInviteOpen(true);
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate room invite link.");
    }
  };

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePg?.id) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await api.post(`/pg/${activePg.id}/rooms`, {
        floorNumber,
        roomNumber,
        type,
        rentAmount: Number(rentAmount),
        depositAmount: Number(depositAmount || 0),
        maintenanceAmount: Number(maintenanceAmount || 0),
        bedCount,
      });
      handleClose();
      fetchRooms(); // refresh

      // Auto open invite for newly created room
      if (response.data) {
        handleRoomInvite(response.data);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to create room.");
    } finally {
      setSubmitting(false);
    }
  };

  // 1. Compute Statistics from Raw Data
  const stats = useMemo(() => {
    let totalRooms = 0;
    let singleSharingRooms = 0;
    let doubleSharingRooms = 0;
    let tripleSharingRooms = 0;
    let fourSharingRooms = 0;
    let otherSharingRooms = 0;

    let totalBeds = 0;
    let occupiedBeds = 0;
    let vacantBeds = 0;
    let maintenanceBeds = 0;
    let reservedBeds = 0;
    let cleaningBeds = 0;

    let fullyOccupiedRoomsCount = 0;
    let partiallyOccupiedRoomsCount = 0;
    let fullyVacantRoomsCount = 0;

    floors.forEach((floor) => {
      floor.rooms?.forEach((room: any) => {
        totalRooms++;

        // Sharing type breakdown
        const typeNormalized = (room.type || "").toLowerCase();
        if (typeNormalized.includes("single") || typeNormalized.includes("1")) {
          singleSharingRooms++;
        } else if (typeNormalized.includes("double") || typeNormalized.includes("2")) {
          doubleSharingRooms++;
        } else if (typeNormalized.includes("triple") || typeNormalized.includes("3")) {
          tripleSharingRooms++;
        } else if (typeNormalized.includes("four") || typeNormalized.includes("4")) {
          fourSharingRooms++;
        } else {
          otherSharingRooms++;
        }

        // Bed occupancy calculation
        const roomBedsCount = room.beds?.length || 0;
        let roomOccupiedCount = 0;
        let roomVacantCount = 0;

        room.beds?.forEach((bed: any) => {
          totalBeds++;
          if (bed.status === "OCCUPIED") {
            occupiedBeds++;
            roomOccupiedCount++;
          } else if (bed.status === "VACANT") {
            vacantBeds++;
            roomVacantCount++;
          } else if (bed.status === "MAINTENANCE") {
            maintenanceBeds++;
          } else if (bed.status === "RESERVED") {
            reservedBeds++;
          } else if (bed.status === "CLEANING") {
            cleaningBeds++;
          }
        });

        if (roomBedsCount > 0) {
          if (roomOccupiedCount === roomBedsCount) {
            fullyOccupiedRoomsCount++;
          } else if (roomVacantCount === roomBedsCount) {
            fullyVacantRoomsCount++;
          } else {
            partiallyOccupiedRoomsCount++;
          }
        }
      });
    });

    return {
      totalRooms,
      singleSharingRooms,
      doubleSharingRooms,
      tripleSharingRooms,
      fourSharingRooms,
      otherSharingRooms,
      totalBeds,
      occupiedBeds,
      vacantBeds,
      maintenanceBeds,
      reservedBeds,
      cleaningBeds,
      fullyOccupiedRoomsCount,
      partiallyOccupiedRoomsCount,
      fullyVacantRoomsCount,
      occupancyPercentage: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
    };
  }, [floors]);

  // 2. Filter Floors and Rooms dynamically
  const filteredFloorsAndRooms = useMemo(() => {
    return floors
      .map((floor) => {
        const filteredRooms = (floor.rooms || []).filter((room: any) => {
          // Search query match (room number or occupant name/details)
          if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesRoomNo = (room.number || "").toLowerCase().includes(query);
            const matchesTenant = room.beds?.some(
              (bed: any) =>
                bed.tenant?.name?.toLowerCase().includes(query) ||
                bed.tenant?.phone?.toLowerCase().includes(query) ||
                bed.tenant?.email?.toLowerCase().includes(query)
            );
            if (!matchesRoomNo && !matchesTenant) return false;
          }

          // Sharing type match
          if (sharingFilter !== "All") {
            const typeNormalized = (room.type || "").toLowerCase();
            if (sharingFilter === "Single" && !(typeNormalized.includes("single") || typeNormalized.includes("1"))) return false;
            if (sharingFilter === "Double" && !(typeNormalized.includes("double") || typeNormalized.includes("2"))) return false;
            if (sharingFilter === "Triple" && !(typeNormalized.includes("triple") || typeNormalized.includes("3"))) return false;
            if (sharingFilter === "Four" && !(typeNormalized.includes("four") || typeNormalized.includes("4"))) return false;
          }

          // Occupancy match
          if (occupancyFilter !== "All") {
            const totalBedsCount = room.beds?.length || 0;
            const occupiedBedsCount = room.beds?.filter((b: any) => b.status === "OCCUPIED").length || 0;
            const vacantBedsCount = room.beds?.filter((b: any) => b.status === "VACANT").length || 0;

            if (occupancyFilter === "Fully Vacant" && vacantBedsCount !== totalBedsCount) return false;
            if (occupancyFilter === "Partially Vacant" && (occupiedBedsCount === 0 || vacantBedsCount === 0)) return false;
            if (occupancyFilter === "Fully Occupied" && occupiedBedsCount !== totalBedsCount) return false;
          }

          return true;
        });

        return {
          ...floor,
          rooms: filteredRooms,
        };
      })
      .filter((floor) => {
        // Floor level match
        if (floorFilter !== "All" && floor.number.toString() !== floorFilter.toString()) {
          return false;
        }
        // Only show floor if there is at least one matching room
        return floor.rooms.length > 0;
      });
  }, [floors, searchQuery, sharingFilter, occupancyFilter, floorFilter]);

  // 3. Flat filtered rooms list
  const allFilteredRooms = useMemo(() => {
    const list: any[] = [];
    filteredFloorsAndRooms.forEach((floor) => {
      floor.rooms.forEach((room: any) => {
        list.push({
          ...room,
          floorNumber: floor.number,
          pgName: floor.pg?.name || "",
        });
      });
    });
    return list;
  }, [filteredFloorsAndRooms]);

  // 4. Room Card Visual Component
  const renderRoomCard = (room: any) => {
    const totalBeds = room.beds?.length || 0;
    const occupiedBeds = room.beds?.filter((b: any) => b.status === "OCCUPIED").length || 0;
    const vacantBeds = room.beds?.filter((b: any) => b.status === "VACANT").length || 0;
    
    const isFullyOccupied = occupiedBeds === totalBeds;
    const isFullyVacant = vacantBeds === totalBeds;
    const isPartiallyOccupied = !isFullyOccupied && !isFullyVacant;

    let borderThemeColor: (theme: any) => string = (theme: any) => theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.08)" : "#cbd5e1";
    let shadowColor: (theme: any) => string = (theme: any) => theme.palette.mode === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(148, 163, 184, 0.08)";
    let statusBadgeText = "Vacant";
    let statusBadgeColor: "success" | "error" | "info" = "success";

    if (isFullyOccupied) {
      borderThemeColor = (theme: any) => theme.palette.mode === "dark" ? "rgba(239, 68, 68, 0.3)" : "#fca5a5";
      shadowColor = (theme: any) => theme.palette.mode === "dark" ? "rgba(239, 68, 68, 0.04)" : "rgba(239, 68, 68, 0.06)";
      statusBadgeText = "Full";
      statusBadgeColor = "error";
    } else if (isPartiallyOccupied) {
      borderThemeColor = (theme: any) => theme.palette.mode === "dark" ? "rgba(99, 102, 241, 0.3)" : "#c7d2fe";
      shadowColor = (theme: any) => theme.palette.mode === "dark" ? "rgba(99, 102, 241, 0.04)" : "rgba(99, 102, 241, 0.06)";
      statusBadgeText = `${vacantBeds} Vacant`;
      statusBadgeColor = "info";
    } else {
      borderThemeColor = (theme: any) => theme.palette.mode === "dark" ? "rgba(16, 185, 129, 0.3)" : "#a7f3d0";
      shadowColor = (theme: any) => theme.palette.mode === "dark" ? "rgba(16, 185, 129, 0.04)" : "rgba(16, 185, 129, 0.06)";
      statusBadgeText = "Vacant";
      statusBadgeColor = "success";
    }

    const roomOccupancyPercent = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    return (
      <Card 
        key={room.id}
        sx={{ 
          border: "1px solid", 
          borderColor: borderThemeColor, 
          boxShadow: (theme) => `0 4px 20px ${shadowColor(theme)}`,
          borderRadius: 4,
          transition: "all 0.25s ease",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: (theme) => `0 8px 30px ${shadowColor(theme)}`,
            borderColor: isFullyOccupied ? "error.main" : isPartiallyOccupied ? "primary.main" : "success.main"
          }
        }}
      >
        <CardContent sx={{ p: 2.5, flexGrow: 1, display: "flex", flexDirection: "column" }}>
          {/* Room Header */}
          <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 1.5 }}>
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <RoomIcon sx={{ color: isFullyOccupied ? "error.main" : isPartiallyOccupied ? "primary.main" : "success.main", fontSize: 22 }} />
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Room {room.number}
                </Typography>
                <Tooltip title="Get Invite Link & QR Code">
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleRoomInvite(room)}
                    sx={{ ml: 0.5, p: 0.25 }}
                  >
                    <QrCodeIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
                {isManagement && (
                  <>
                    <Tooltip title="Edit Room">
                      <IconButton
                        size="small"
                        color="warning"
                        onClick={() => handleEditClick(room)}
                        sx={{ ml: 0.25, p: 0.25 }}
                      >
                        <EditIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Room">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteClick(room)}
                        sx={{ ml: 0.25, p: 0.25 }}
                      >
                        <DeleteIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </>
                )}
              </Box>
              {room.floorNumber && (
                <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.25, fontWeight: 600 }}>
                  <FloorIcon sx={{ fontSize: 12 }} /> Floor {room.floorNumber} {room.pgName && `| PG: ${room.pgName}`}
                </Typography>
              )}
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 0.25 }}>
              <Chip 
                label={room.type} 
                size="small" 
                color="primary"
                variant={room.type?.includes("Single") ? "filled" : "outlined"}
                sx={{ fontWeight: 600, fontSize: "0.7rem", height: 22 }}
              />
              <Chip 
                label={statusBadgeText} 
                size="small" 
                color={statusBadgeColor} 
                sx={{ fontWeight: 700, height: 18, fontSize: "0.65rem", mt: 0.5 }}
              />
            </Box>
          </Box>

          {/* Pricing Info */}
          <Box sx={{ bgcolor: "action.hover", p: 1.25, borderRadius: 2, mb: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontSize: "0.7rem" }}>
                Monthly Rent
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "text.primary" }}>
                ₹{room.rentAmount}
              </Typography>
            </Box>
            <Box sx={{ textAlign: "right" }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontSize: "0.7rem" }}>
                Deposit
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: "text.secondary" }}>
                ₹{room.depositAmount}
              </Typography>
            </Box>
          </Box>

          {/* Room Bed Occupancy Progress Bar */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, fontSize: "0.75rem" }}>
                Occupancy: {occupiedBeds} / {totalBeds} Beds
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 700, color: isFullyOccupied ? "error.main" : "text.primary", fontSize: "0.75rem" }}>
                {roomOccupancyPercent}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={roomOccupancyPercent} 
              color={isFullyOccupied ? "error" : isPartiallyOccupied ? "primary" : "success"}
              sx={{ height: 6, borderRadius: 3, bgcolor: "action.selected" }}
            />
          </Box>

          <Divider sx={{ mb: 1.5 }} />

          {/* Beds list */}
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, mb: 1, display: "flex", alignItems: "center", gap: 0.5, textTransform: "uppercase", letterSpacing: 0.5 }}>
            <BedIcon sx={{ fontSize: 14 }} /> Beds Details
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, flexGrow: 1 }}>
            {room.beds?.map((bed: any) => {
              const isVacant = bed.status === "VACANT";
              const isOccupied = bed.status === "OCCUPIED";
              
              let statusBg = "background.paper";
              let statusBorder = "divider";
              let statusBadgeColor = "default";
              let statusLabel = bed.status;

              if (isVacant) {
                statusBg = "rgba(16, 185, 129, 0.02)";
                statusBorder = "rgba(16, 185, 129, 0.12)";
                statusBadgeColor = "success";
                statusLabel = "Vacant";
              } else if (isOccupied) {
                statusBg = "rgba(99, 102, 241, 0.02)";
                statusBorder = "rgba(99, 102, 241, 0.12)";
                statusBadgeColor = "primary";
                statusLabel = "Occupied";
              } else {
                statusBg = "rgba(245, 158, 11, 0.02)";
                statusBorder = "rgba(245, 158, 11, 0.12)";
                statusBadgeColor = "warning";
                statusLabel = bed.status;
              }

              return (
                <Box
                  key={bed.id}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    p: 1.25,
                    borderRadius: 2,
                    bgcolor: statusBg,
                    border: "1px solid",
                    borderColor: statusBorder,
                    transition: "all 0.2s ease",
                    "&:hover": {
                      borderColor: isVacant ? "success.main" : isOccupied ? "primary.main" : "warning.main",
                    }
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <BedIcon 
                        fontSize="small" 
                        color={isVacant ? "success" : isOccupied ? "primary" : "warning"} 
                        sx={{ fontSize: 16 }}
                      />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {bed.number}
                      </Typography>
                    </Box>
                    <Chip
                      label={statusLabel}
                      size="small"
                      color={statusBadgeColor as any}
                      sx={{ height: 16, fontSize: "0.6rem", fontWeight: 700 }}
                    />
                  </Box>

                  {isOccupied && bed.tenant ? (
                    <Box sx={{ mt: 0.75, pl: 2.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.85rem", color: "text.primary" }}>
                        {bed.tenant.name}
                      </Typography>
                      {bed.tenant.phone && (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.25, color: "text.secondary" }}>
                          <PhoneIcon sx={{ fontSize: 10 }} />
                          <Typography variant="caption" sx={{ fontSize: "0.75rem", fontWeight: 500 }}>
                            {bed.tenant.phone}
                          </Typography>
                        </Box>
                      )}
                      {bed.tenant.email && (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.15, color: "text.secondary" }}>
                          <EmailIcon sx={{ fontSize: 10 }} />
                          <Typography variant="caption" sx={{ fontSize: "0.75rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block", maxWidth: 180, fontWeight: 500 }}>
                            {bed.tenant.email}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  ) : (
                    !isVacant && (
                      <Box sx={{ mt: 0.5, pl: 2.5 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontStyle: "italic", fontSize: "0.75rem" }}>
                          Under {bed.status.toLowerCase()} status
                        </Typography>
                      </Box>
                    )
                  )}
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    );
  };

  if (!activePg?.id) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Alert severity="info" sx={{ borderRadius: 2 }}>Please select or add a PG property first.</Alert>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Title Header */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" }, gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Rooms & Beds
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage room properties, check vacancy metrics, and track tenant allocations.
          </Typography>
        </Box>
        {isManagement && (
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button variant="outlined" color="primary" startIcon={<ImportIcon />} onClick={() => router.push("/data-hub?tab=rooms")} disabled={activePg?.id === "all"} size="small">
              Import CSV
            </Button>
            <Button variant="outlined" color="secondary" startIcon={<ExportIcon />} onClick={() => router.push("/data-hub?tab=rooms")} disabled={activePg?.id === "all"} size="small">
              Export CSV
            </Button>
            <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={handleOpen} disabled={activePg?.id === "all"} size="small">
              Add Room
            </Button>
          </Box>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Statistics Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Total Rooms Card */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card 
            sx={{ 
              borderRadius: 4, 
              background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)", 
              color: "#ffffff",
              boxShadow: "0 10px 20px -10px rgba(79, 70, 229, 0.3)",
              position: "relative",
              overflow: "hidden",
              border: "none",
              height: "100%"
            }}
          >
            <Box sx={{ position: "absolute", right: -10, top: -10, opacity: 0.15, color: "#ffffff" }}>
              <RoomIcon sx={{ fontSize: 90 }} />
            </Box>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="caption" sx={{ opacity: 0.8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>
                Total Rooms
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, my: 0.5 }}>
                {stats.totalRooms}
              </Typography>
              <Divider sx={{ my: 1, borderColor: "rgba(255,255,255,0.15)" }} />
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0.5, fontSize: "0.75rem", opacity: 0.9 }}>
                <Box>1-Share: <strong>{stats.singleSharingRooms}</strong></Box>
                <Box>2-Share: <strong>{stats.doubleSharingRooms}</strong></Box>
                <Box>3-Share: <strong>{stats.tripleSharingRooms}</strong></Box>
                <Box>4-Share: <strong>{stats.fourSharingRooms}</strong></Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Bed Occupancy Card */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 4, position: "relative", overflow: "hidden", p: 2.5, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <Box sx={{ position: "absolute", right: -10, top: -10, color: "action.disabled", opacity: 0.06 }}>
              <BedIcon sx={{ fontSize: 90 }} />
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>
                Bed Occupancy
              </Typography>
              <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.5, my: 0.5 }}>
                <Typography variant="h3" sx={{ fontWeight: 800 }}>
                  {stats.occupiedBeds}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  / {stats.totalBeds} Beds
                </Typography>
              </Box>
            </Box>
            <Box sx={{ mt: 1 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5, fontSize: "0.8rem" }}>
                <Typography variant="caption" sx={{ fontWeight: 700 }} color="primary">Occupancy Rate</Typography>
                <Typography variant="caption" sx={{ fontWeight: 800 }} color="primary">{stats.occupancyPercentage}%</Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={stats.occupancyPercentage} 
                sx={{ height: 6, borderRadius: 3, bgcolor: "action.hover" }} 
              />
            </Box>
          </Card>
        </Grid>

        {/* Room Status Card */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 4, position: "relative", overflow: "hidden", p: 2.5, height: "100%" }}>
            <Box sx={{ position: "absolute", right: -10, top: -10, color: "action.disabled", opacity: 0.06 }}>
              <DashboardIcon sx={{ fontSize: 90 }} />
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, mb: 1, display: "block" }}>
              Room Availability
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "error.main" }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Fully Occupied</Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{stats.fullyOccupiedRoomsCount}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "info.main" }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Has Vacancy</Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{stats.partiallyOccupiedRoomsCount}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "success.main" }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Fully Vacant</Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{stats.fullyVacantRoomsCount}</Typography>
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Bed Status Distribution Card */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: 4, position: "relative", overflow: "hidden", p: 2.5, height: "100%" }}>
            <Box sx={{ position: "absolute", right: -10, top: -10, color: "action.disabled", opacity: 0.06 }}>
              <HotelIcon sx={{ fontSize: 90 }} />
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, mb: 1, display: "block" }}>
              Beds Status
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "success.main" }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Vacant Beds</Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }} color="success.main">{stats.vacantBeds}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "primary.main" }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Occupied Beds</Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }} color="primary.main">{stats.occupiedBeds}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "warning.main" }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Reserved / Maint.</Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }} color="warning.main">{stats.reservedBeds + stats.maintenanceBeds + stats.cleaningBeds}</Typography>
              </Box>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Search and Filters Section */}
      <Paper sx={{ p: 2, mb: 4, borderRadius: 3, display: "flex", flexDirection: "column", gap: 2 }}>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "center" }}>
          {/* Search Box */}
          <TextField
            size="small"
            placeholder="Search room number or tenant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <SearchIcon color="action" sx={{ mr: 1, fontSize: 18 }} />
                ),
                endAdornment: searchQuery && (
                  <IconButton size="small" onClick={() => setSearchQuery("")}>
                    <ClearIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                )
              }
            }}
            sx={{ flexGrow: 1, minWidth: { xs: "100%", sm: 240 } }}
          />

          {/* Sharing Type Filter */}
          <TextField
            select
            size="small"
            label="Sharing Type"
            value={sharingFilter}
            onChange={(e) => setSharingFilter(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="All">All Types</MenuItem>
            <MenuItem value="Single">Single Sharing</MenuItem>
            <MenuItem value="Double">Double Sharing</MenuItem>
            <MenuItem value="Triple">Triple Sharing</MenuItem>
            <MenuItem value="Four">Four Sharing</MenuItem>
          </TextField>

          {/* Availability / Occupancy Filter */}
          <TextField
            select
            size="small"
            label="Occupancy Status"
            value={occupancyFilter}
            onChange={(e) => setOccupancyFilter(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="All">All Statuses</MenuItem>
            <MenuItem value="Fully Vacant">Fully Vacant</MenuItem>
            <MenuItem value="Partially Vacant">Has Vacancy</MenuItem>
            <MenuItem value="Fully Occupied">Fully Occupied</MenuItem>
          </TextField>

          {/* Floor Filter */}
          <TextField
            select
            size="small"
            label="Floor"
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            sx={{ minWidth: 120 }}
          >
            <MenuItem value="All">All Floors</MenuItem>
            {Array.from(new Set(floors.map((f) => f.number.toString()))).sort().map((floorNum) => (
              <MenuItem key={floorNum} value={floorNum}>Floor {floorNum}</MenuItem>
            ))}
          </TextField>

          {/* View Mode Toggle */}
          <Box sx={{ ml: "auto", display: "flex", border: 1, borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
            <Button
              size="small"
              onClick={() => setViewMode("floor")}
              variant={viewMode === "floor" ? "contained" : "text"}
              color="primary"
              sx={{ borderRadius: 0, px: 2, py: 0.5, borderRight: 1, borderColor: "divider" }}
              startIcon={<FloorIcon sx={{ fontSize: 14 }} />}
            >
              Floors
            </Button>
            <Button
              size="small"
              onClick={() => setViewMode("grid")}
              variant={viewMode === "grid" ? "contained" : "text"}
              color="primary"
              sx={{ borderRadius: 0, px: 2, py: 0.5 }}
              startIcon={<GridIcon sx={{ fontSize: 14 }} />}
            >
              Grid
            </Button>
          </Box>
        </Box>
        
        {/* Active Chips */}
        {(searchQuery || sharingFilter !== "All" || occupancyFilter !== "All" || floorFilter !== "All") && (
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              Active Filters:
            </Typography>
            {searchQuery && (
              <Chip
                label={`Search: "${searchQuery}"`}
                size="small"
                onDelete={() => setSearchQuery("")}
                color="primary"
                variant="outlined"
              />
            )}
            {sharingFilter !== "All" && (
              <Chip
                label={`Sharing: ${sharingFilter}`}
                size="small"
                onDelete={() => setSharingFilter("All")}
                color="primary"
                variant="outlined"
              />
            )}
            {occupancyFilter !== "All" && (
              <Chip
                label={`Occupancy: ${occupancyFilter}`}
                size="small"
                onDelete={() => setOccupancyFilter("All")}
                color="primary"
                variant="outlined"
              />
            )}
            {floorFilter !== "All" && (
              <Chip
                label={`Floor: ${floorFilter}`}
                size="small"
                onDelete={() => setFloorFilter("All")}
                color="primary"
                variant="outlined"
              />
            )}
            <Button 
              size="small" 
              variant="text" 
              color="error" 
              onClick={() => {
                setSearchQuery("");
                setSharingFilter("All");
                setOccupancyFilter("All");
                setFloorFilter("All");
              }}
              startIcon={<ClearIcon />}
              sx={{ ml: "auto", fontSize: "0.75rem", py: 0 }}
            >
              Reset Filters
            </Button>
          </Box>
        )}
      </Paper>

      {/* Main room listing render section */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : floors.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 10 }}>
          <Paper sx={{ p: 5, borderRadius: 3, borderStyle: "dashed" }}>
            <RoomIcon sx={{ fontSize: 60, color: "text.disabled", mb: 2 }} />
            <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>No Rooms Found</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              You haven&apos;t added any rooms to this PG yet. Click the Add Room button to set up your PG rooms configuration.
            </Typography>
            {isManagement && (
              <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={handleOpen}>
                Add Room
              </Button>
            )}
          </Paper>
        </Box>
      ) : filteredFloorsAndRooms.length === 0 && allFilteredRooms.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 10 }}>
          <Paper sx={{ p: 5, borderRadius: 3, bgcolor: "background.paper" }}>
            <FilterIcon sx={{ fontSize: 50, color: "text.disabled", mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>No Matching Rooms</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              No rooms match your search query or filter criteria. Try resetting your search filters.
            </Typography>
            <Button 
              variant="outlined" 
              onClick={() => {
                setSearchQuery("");
                setSharingFilter("All");
                setOccupancyFilter("All");
                setFloorFilter("All");
              }}
            >
              Reset Filters
            </Button>
          </Paper>
        </Box>
      ) : (
        viewMode === "floor" ? (
          filteredFloorsAndRooms.map((floor) => (
            <Paper key={floor.id} sx={{ p: 3, mb: 4, borderRadius: 4 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <FloorIcon color="primary" />
                  <Typography variant="h3" sx={{ fontWeight: 700, color: "text.primary" }}>
                    Floor {floor.number}
                  </Typography>
                </Box>
                <Chip 
                  label={`${floor.rooms.length} ${floor.rooms.length === 1 ? "Room" : "Rooms"}`} 
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
              </Box>
              <Grid container spacing={3}>
                {floor.rooms.map((room: any) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={room.id}>
                    {renderRoomCard({ ...room, floorNumber: floor.number, pgName: floor.pg?.name || "" })}
                  </Grid>
                ))}
              </Grid>
            </Paper>
          ))
        ) : (
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 3, display: "flex", alignItems: "center", gap: 1 }}>
              <GridIcon color="primary" /> All Rooms ({allFilteredRooms.length})
            </Typography>
            <Grid container spacing={3}>
              {allFilteredRooms.map((room: any) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={room.id}>
                  {renderRoomCard(room)}
                </Grid>
              ))}
            </Grid>
          </Paper>
        )
      )}

      {/* Add Room Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Add New Room</DialogTitle>
        <form onSubmit={handleAddRoom}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Floor Number"
                  type="number"
                  fullWidth
                  value={floorNumber}
                  onChange={(e) => setFloorNumber(Number(e.target.value))}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Room Number"
                  placeholder="e.g. 101"
                  fullWidth
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  select
                  label="Sharing Type"
                  fullWidth
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  required
                >
                  <MenuItem value="Single Sharing">Single Sharing</MenuItem>
                  <MenuItem value="Double Sharing">Double Sharing</MenuItem>
                  <MenuItem value="Triple Sharing">Triple Sharing</MenuItem>
                  <MenuItem value="Four Sharing">Four Sharing</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Bed Count"
                  type="number"
                  fullWidth
                  value={bedCount}
                  onChange={(e) => setBedCount(Number(e.target.value))}
                  slotProps={{ htmlInput: { min: 1, max: 10 } }}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Monthly Rent (₹)"
                  type="number"
                  fullWidth
                  value={rentAmount}
                  onChange={(e) => setRentAmount(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Security Deposit (₹)"
                  type="number"
                  fullWidth
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Maintenance Rate (₹)"
                  type="number"
                  fullWidth
                  value={maintenanceAmount}
                  onChange={(e) => setMaintenanceAmount(e.target.value)}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? "Creating..." : "Create Room"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {inviteRoom && (
        <QRInviteDialog
          open={roomInviteOpen}
          onClose={() => {
            setRoomInviteOpen(false);
            setInviteRoom(null);
          }}
          inviteUrl={roomInviteUrl}
          roomNumber={inviteRoom.number}
          pgName={activePg?.name}
        />
      )}

      {/* Edit Room Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Edit Room Details</DialogTitle>
        <form onSubmit={handleUpdateRoom}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Floor Number"
                  type="number"
                  fullWidth
                  value={editFloorNumber}
                  onChange={(e) => setEditFloorNumber(Number(e.target.value))}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Room Number"
                  placeholder="e.g. 101"
                  fullWidth
                  value={editRoomNumber}
                  onChange={(e) => setEditRoomNumber(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  select
                  label="Sharing Type"
                  fullWidth
                  value={editType}
                  onChange={(e) => setEditType(e.target.value)}
                  required
                >
                  <MenuItem value="Single Sharing">Single Sharing</MenuItem>
                  <MenuItem value="Double Sharing">Double Sharing</MenuItem>
                  <MenuItem value="Triple Sharing">Triple Sharing</MenuItem>
                  <MenuItem value="Four Sharing">Four Sharing</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Bed Count"
                  type="number"
                  fullWidth
                  value={editBedCount}
                  onChange={(e) => handleEditBedCountChange(Number(e.target.value))}
                  slotProps={{ htmlInput: { min: 1, max: 10 } }}
                  required
                  helperText="Increasing adds vacant beds. Decreasing removes vacant beds."
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Monthly Rent (₹)"
                  type="number"
                  fullWidth
                  value={editRentAmount}
                  onChange={(e) => setEditRentAmount(e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Security Deposit (₹)"
                  type="number"
                  fullWidth
                  value={editDepositAmount}
                  onChange={(e) => setEditDepositAmount(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Maintenance Rate (₹)"
                  type="number"
                  fullWidth
                  value={editMaintenanceAmount}
                  onChange={(e) => setEditMaintenanceAmount(e.target.value)}
                />
              </Grid>

              {/* Beds list management */}
              {editBeds.length > 0 && (
                <Grid size={{ xs: 12 }}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Beds Configuration ({editBeds.length})
                  </Typography>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    {editBeds.map((bed, index) => {
                      const isOccupied = bed.status === "OCCUPIED" || bed.tenant;
                      return (
                        <Box
                          key={bed.id}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor: "action.hover",
                          }}
                        >
                          <TextField
                            size="small"
                            label={`Bed ${index + 1} Name`}
                            value={bed.number}
                            onChange={(e) => {
                              const updatedBeds = [...editBeds];
                              updatedBeds[index].number = e.target.value;
                              setEditBeds(updatedBeds);
                            }}
                            required
                            sx={{ flexGrow: 1 }}
                          />
                          <TextField
                            select
                            size="small"
                            label="Status"
                            value={bed.status}
                            disabled={isOccupied}
                            onChange={(e) => {
                              const updatedBeds = [...editBeds];
                              updatedBeds[index].status = e.target.value;
                              setEditBeds(updatedBeds);
                            }}
                            sx={{ width: 150 }}
                            helperText={isOccupied ? "Occupied by Tenant" : ""}
                          >
                            <MenuItem value="VACANT">Vacant</MenuItem>
                            <MenuItem value="OCCUPIED" disabled>Occupied</MenuItem>
                            <MenuItem value="RESERVED">Reserved</MenuItem>
                            <MenuItem value="MAINTENANCE">Maintenance</MenuItem>
                            <MenuItem value="CLEANING">Cleaning</MenuItem>
                          </TextField>
                        </Box>
                      );
                    })}
                  </Box>
                </Grid>
              )}
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={updating}>
              {updating ? "Saving..." : "Save Changes"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Room</DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            Are you sure you want to delete <strong>Room {deletingRoom?.number}</strong>?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            This action is permanent and cannot be undone. All beds and configurations associated with this room will be deleted.
          </Typography>
          {deletingRoom?.beds?.some((b: any) => b.status === "OCCUPIED" || b.tenant) && (
            <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
              Warning: This room has active/occupied beds. You must checkout all tenants before deleting.
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleting || deletingRoom?.beds?.some((b: any) => b.status === "OCCUPIED" || b.tenant)}
          >
            {deleting ? "Deleting..." : "Delete Room"}
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardLayout>
  );
}
