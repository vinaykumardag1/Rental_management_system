"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  Checkbox,
} from "@mui/material";
import {
  Notifications as BellIcon,
  NotificationsActive as AlertIcon,
  ReportProblem as ComplaintIcon,
  People as TenantIcon,
  MonetizationOn as RentIcon,
  Person as VisitorIcon,
  Info as SystemIcon,
  ContactMail as LeadIcon,
  Star as HighlightIcon,
  DoneAll as DoneIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  CheckCircle as CheckIcon,
  ChevronRight as ArrowIcon,
  MarkEmailRead as ReadAllIcon,
  CleaningServices as ClearIcon,
} from "@mui/icons-material";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import api from "@/lib/api";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  type: string;
  createdAt: string;
}

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedTab, setSelectedTab] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchNotifications = useCallback(async () => {
    try {
      setRefreshing(true);
      const res = await api.get("/notifications?limit=200");
      if (res.data) {
        setNotifications(res.data.notifications || []);
        setTotalCount(res.data.totalCount || 0);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleTabChange = (_: React.SyntheticEvent, newValue: string) => {
    setSelectedTab(newValue);
    setSelectedIds([]);
  };

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Error marking read:", err);
    }
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await api.delete(`/notifications/${id}`);
      const target = notifications.find((n) => n.id === id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (target && !target.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
      setSelectedIds((prev) => prev.filter((i) => i !== id));
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Error marking all read:", err);
    }
  };

  const handleClearRead = async () => {
    try {
      await api.delete("/notifications/clear-all");
      setNotifications((prev) => prev.filter((n) => !n.isRead));
      setSelectedIds([]);
    } catch (err) {
      console.error("Error clearing notifications:", err);
    }
  };

  const handleSelectToggle = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredNotifications.map((n) => n.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkMarkRead = async () => {
    for (const id of selectedIds) {
      await handleMarkAsRead(id);
    }
    setSelectedIds([]);
  };

  const handleBulkDelete = async () => {
    for (const id of selectedIds) {
      await handleDelete(id);
    }
    setSelectedIds([]);
  };

  const handleCardClick = (notification: NotificationItem) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }

    switch (notification.type) {
      case "COMPLAINT":
        router.push("/complaints");
        break;
      case "TENANT":
        router.push("/tenants");
        break;
      case "RENT_PENDING":
      case "PAYMENT":
        router.push("/rent");
        break;
      default:
        break;
    }
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      // Tab filter
      if (selectedTab === "UNREAD" && item.isRead) return false;
      if (selectedTab !== "ALL" && selectedTab !== "UNREAD" && item.type !== selectedTab) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = item.title.toLowerCase().includes(q);
        const msgMatch = item.message.toLowerCase().includes(q);
        return titleMatch || msgMatch;
      }
      return true;
    });
  }, [notifications, selectedTab, searchQuery]);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {
      COMPLAINT: 0,
      TENANT: 0,
      RENT_PENDING: 0,
      ALERT: 0,
      HIGHLIGHT: 0,
    };
    notifications.forEach((n) => {
      if (counts[n.type] !== undefined) {
        counts[n.type]++;
      }
    });
    return counts;
  }, [notifications]);

  const getIconForType = (type: string) => {
    switch (type) {
      case "COMPLAINT":
        return <ComplaintIcon sx={{ color: "#ef4444" }} />;
      case "TENANT":
        return <TenantIcon sx={{ color: "#3b82f6" }} />;
      case "RENT_PENDING":
      case "PAYMENT":
        return <RentIcon sx={{ color: "#10b981" }} />;
      case "VISITOR":
        return <VisitorIcon sx={{ color: "#8b5cf6" }} />;
      case "LEAD":
        return <LeadIcon sx={{ color: "#f59e0b" }} />;
      case "HIGHLIGHT":
        return <HighlightIcon sx={{ color: "#ec4899" }} />;
      case "ALERT":
        return <AlertIcon sx={{ color: "#f97316" }} />;
      default:
        return <SystemIcon sx={{ color: "#6b7280" }} />;
    }
  };

  const getTypeBadgeColor = (type: string): "error" | "info" | "success" | "warning" | "secondary" | "default" => {
    switch (type) {
      case "COMPLAINT":
        return "error";
      case "TENANT":
        return "info";
      case "RENT_PENDING":
      case "PAYMENT":
        return "success";
      case "ALERT":
        return "warning";
      case "HIGHLIGHT":
        return "secondary";
      default:
        return "default";
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <DashboardLayout>
      <Box sx={{ pb: 6 }}>
        {/* Header Title Section */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            gap: 2,
            mb: 4,
          }}
        >
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, tracking: "-0.02em" }}>
              Notification Center
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
              Stay updated on new tenant onboardings, complaints, rent payments, and highlights.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={fetchNotifications}
              disabled={refreshing}
              sx={{ borderRadius: 2.5 }}
            >
              Refresh
            </Button>
            {unreadCount > 0 && (
              <Button
                variant="outlined"
                color="primary"
                startIcon={<ReadAllIcon />}
                onClick={handleMarkAllAsRead}
                sx={{ borderRadius: 2.5 }}
              >
                Mark All Read
              </Button>
            )}
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<ClearIcon />}
              onClick={handleClearRead}
              sx={{ borderRadius: 2.5 }}
            >
              Clear Read
            </Button>
          </Stack>
        </Box>

        {/* Top Summary Metrics Cards */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                borderRadius: 3.5,
                p: 1.5,
                bgcolor: "background.paper",
                boxShadow: "0 4px 12px 0 rgba(0,0,0,0.05)",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <CardContent sx={{ p: "16px !important" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Total Received
                  </Typography>
                  <BellIcon sx={{ color: "primary.main", opacity: 0.8 }} />
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 1 }}>
                  {totalCount}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {unreadCount} unread pending
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                borderRadius: 3.5,
                p: 1.5,
                bgcolor: "background.paper",
                boxShadow: "0 4px 12px 0 rgba(0,0,0,0.05)",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <CardContent sx={{ p: "16px !important" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Complaints
                  </Typography>
                  <ComplaintIcon sx={{ color: "#ef4444" }} />
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 1, color: "#ef4444" }}>
                  {typeCounts.COMPLAINT || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Resident issues & tickets
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                borderRadius: 3.5,
                p: 1.5,
                bgcolor: "background.paper",
                boxShadow: "0 4px 12px 0 rgba(0,0,0,0.05)",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <CardContent sx={{ p: "16px !important" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Tenants
                  </Typography>
                  <TenantIcon sx={{ color: "#3b82f6" }} />
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 1, color: "#3b82f6" }}>
                  {typeCounts.TENANT || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Onboarding & registration
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                borderRadius: 3.5,
                p: 1.5,
                bgcolor: "background.paper",
                boxShadow: "0 4px 12px 0 rgba(0,0,0,0.05)",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <CardContent sx={{ p: "16px !important" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Rent & Payments
                  </Typography>
                  <RentIcon sx={{ color: "#10b981" }} />
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 1, color: "#10b981" }}>
                  {typeCounts.RENT_PENDING || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Rent updates & transactions
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filter Bar & Search */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 3.5,
            border: "1px solid",
            borderColor: "divider",
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "stretch", md: "center" },
            gap: 2,
          }}
        >
          <Tabs
            value={selectedTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              minHeight: 40,
              "& .MuiTab-root": {
                minHeight: 40,
                fontWeight: 600,
                borderRadius: 2,
                px: 2,
                mr: 1,
                fontSize: "0.85rem",
              },
            }}
          >
            <Tab label={`All (${totalCount})`} value="ALL" />
            <Tab label={`Unread (${unreadCount})`} value="UNREAD" />
            <Tab label="Complaints" value="COMPLAINT" />
            <Tab label="Tenants" value="TENANT" />
            <Tab label="Payments" value="RENT_PENDING" />
            <Tab label="Platform Highlights" value="ALERT" />
            <Tab label="Leads" value="LEAD" />
          </Tabs>

          <TextField
            placeholder="Search notifications..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              minWidth: { xs: "100%", md: 240 },
              "& .MuiOutlinedInput-root": { borderRadius: 2.5 },
            }}
          />
        </Paper>

        {/* Bulk Actions Bar */}
        {selectedIds.length > 0 && (
          <Paper
            elevation={2}
            sx={{
              p: 1.5,
              px: 3,
              mb: 3,
              borderRadius: 3,
              bgcolor: "primary.main",
              color: "primary.contrastText",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {selectedIds.length} items selected
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="contained"
                color="inherit"
                onClick={handleBulkMarkRead}
                sx={{ color: "primary.main", fontWeight: 700, bgcolor: "#fff" }}
              >
                Mark Read
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                onClick={handleBulkDelete}
                sx={{ borderColor: "rgba(255,255,255,0.7)" }}
              >
                Delete
              </Button>
            </Stack>
          </Paper>
        )}

        {/* Select All Checkbox Header */}
        {filteredNotifications.length > 0 && (
          <Box sx={{ display: "flex", alignItems: "center", px: 2, mb: 1.5 }}>
            <Checkbox
              size="small"
              checked={
                selectedIds.length > 0 &&
                selectedIds.length === filteredNotifications.length
              }
              indeterminate={
                selectedIds.length > 0 &&
                selectedIds.length < filteredNotifications.length
              }
              onChange={handleSelectAll}
            />
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              Select All ({filteredNotifications.length} items)
            </Typography>
          </Box>
        )}

        {/* Notifications List */}
        {loading ? (
          <Stack spacing={2}>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton
                key={i}
                variant="rectangular"
                height={84}
                sx={{ borderRadius: 3 }}
              />
            ))}
          </Stack>
        ) : filteredNotifications.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 6,
              textAlign: "center",
              borderRadius: 4,
              border: "1px border",
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <BellIcon sx={{ fontSize: 60, opacity: 0.2, mb: 2 }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              No notifications found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 360, mx: "auto" }}>
              {searchQuery
                ? `No alerts matching "${searchQuery}". Try adjusting your search keyword.`
                : "You're all caught up! High priority updates and alerts will appear here."}
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={1.5}>
            {filteredNotifications.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <Paper
                  key={item.id}
                  elevation={0}
                  onClick={() => handleCardClick(item)}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: isSelected
                      ? "primary.main"
                      : item.isRead
                      ? "divider"
                      : "primary.light",
                    bgcolor: isSelected
                      ? "action.selected"
                      : item.isRead
                      ? "background.paper"
                      : "action.hover",
                    cursor: "pointer",
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      boxShadow: "0 4px 14px 0 rgba(0,0,0,0.06)",
                      borderColor: "primary.main",
                    },
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Checkbox
                    size="small"
                    checked={isSelected}
                    onChange={(e) => handleSelectToggle(item.id, e)}
                    onClick={(e) => e.stopPropagation()}
                  />

                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: "action.disabledBackground",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {getIconForType(item.type)}
                  </Box>

                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        flexWrap: "wrap",
                        mb: 0.5,
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: item.isRead ? 600 : 800,
                          color: item.isRead ? "text.primary" : "primary.main",
                          lineHeight: 1.2,
                        }}
                      >
                        {item.title}
                      </Typography>

                      <Chip
                        label={item.type.replace("_", " ")}
                        size="small"
                        color={getTypeBadgeColor(item.type)}
                        variant={item.isRead ? "outlined" : "filled"}
                        sx={{ height: 20, fontSize: "0.68rem", fontWeight: 700 }}
                      />

                      {!item.isRead && (
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            bgcolor: "primary.main",
                          }}
                        />
                      )}
                    </Box>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        lineHeight: 1.4,
                        wordBreak: "break-word",
                      }}
                    >
                      {item.message}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 1,
                      flexShrink: 0,
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontWeight: 600 }}
                    >
                      {formatTime(item.createdAt)}
                    </Typography>

                    <Stack direction="row" spacing={0.5}>
                      {!item.isRead && (
                        <Tooltip title="Mark as read">
                          <IconButton
                            size="small"
                            onClick={(e) => handleMarkAsRead(item.id, e)}
                            sx={{ color: "primary.main" }}
                          >
                            <DoneIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={(e) => handleDelete(item.id, e)}
                          sx={{ color: "text.secondary", "&:hover": { color: "error.main" } }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Box>
                </Paper>
              );
            })}
          </Stack>
        )}
      </Box>
    </DashboardLayout>
  );
}
