"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Popover,
  Typography,
  Chip,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import {
  Notifications as BellIcon,
  NotificationsActive as AlertIcon,
  ReportProblem as ComplaintIcon,
  People as TenantIcon,
  MonetizationOn as RentIcon,
  Person as VisitorIcon,
  MarkEmailRead as ReadAllIcon,
  Info as SystemIcon,
  ContactMail as LeadIcon,
  Star as HighlightIcon,
  DoneAll as DoneIcon,
} from "@mui/icons-material";
import api from "@/lib/api";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  type: string;
  createdAt: string;
}

export default function NotificationPopover() {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [markingAll, setMarkingAll] = useState<boolean>(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get("/notifications?limit=15");
      if (res.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  }, []);

  // Poll for notifications every 25 seconds
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(() => {
      fetchNotifications();
    }, 25000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    fetchNotifications();
  };

  const handleClose = () => {
    setAnchorEl(null);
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

  const handleMarkAllAsRead = async () => {
    setMarkingAll(true);
    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Error marking all read:", err);
    } finally {
      setMarkingAll(false);
    }
  };

  const handleNotificationClick = (notification: NotificationItem) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }
    handleClose();

    // Smart route navigation based on notification type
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
      case "VISITOR":
      case "LEAD":
        router.push("/notifications");
        break;
      default:
        router.push("/notifications");
        break;
    }
  };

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

  const formatRelativeTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <IconButton
        color="inherit"
        size="small"
        onClick={handleClick}
        aria-label="notifications"
      >
        <Badge badgeContent={unreadCount} color="error" max={99}>
          <BellIcon fontSize="small" />
        </Badge>
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        slotProps={{
          paper: {
            sx: {
              width: { xs: 320, sm: 380 },
              maxHeight: 480,
              borderRadius: 3,
              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
              overflow: "hidden",
            },
          },
        }}
      >
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "background.paper",
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Chip
                label={`${unreadCount} new`}
                size="small"
                color="primary"
                sx={{ height: 20, fontSize: "0.7rem", fontWeight: 700 }}
              />
            )}
          </Box>
          {unreadCount > 0 && (
            <Tooltip title="Mark all as read">
              <IconButton
                size="small"
                onClick={handleMarkAllAsRead}
                disabled={markingAll}
                sx={{ color: "text.secondary" }}
              >
                {markingAll ? (
                  <CircularProgress size={16} />
                ) : (
                  <ReadAllIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Box sx={{ maxHeight: 360, overflowY: "auto" }}>
          {notifications.length === 0 ? (
            <Box sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>
              <BellIcon sx={{ fontSize: 40, opacity: 0.3, mb: 1 }} />
              <Typography variant="body2">No notifications yet</Typography>
            </Box>
          ) : (
            <List disablePadding>
              {notifications.map((notification, index) => (
                <React.Fragment key={notification.id}>
                  {index > 0 && <Divider component="li" />}
                  <ListItem
                    component="div"
                    onClick={() => handleNotificationClick(notification)}
                    sx={{
                      cursor: "pointer",
                      bgcolor: notification.isRead
                        ? "transparent"
                        : "action.hover",
                      transition: "background-color 0.2s",
                      "&:hover": {
                        bgcolor: "action.selected",
                      },
                      py: 1.5,
                      px: 2,
                    }}
                  >
                    <ListItemAvatar sx={{ minWidth: 44 }}>
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          bgcolor: "action.disabledBackground",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {getIconForType(notification.type)}
                      </Box>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1,
                            mb: 0.3,
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: notification.isRead ? 600 : 700,
                              fontSize: "0.875rem",
                              color: notification.isRead
                                ? "text.primary"
                                : "primary.main",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              maxWidth: 190,
                            }}
                          >
                            {notification.title}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              color: "text.secondary",
                              fontSize: "0.7rem",
                              flexShrink: 0,
                            }}
                          >
                            {formatRelativeTime(notification.createdAt)}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Typography
                          variant="body2"
                          sx={{
                            color: "text.secondary",
                            fontSize: "0.8rem",
                            lineHeight: 1.3,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {notification.message}
                        </Typography>
                      }
                    />
                    {!notification.isRead && (
                      <Tooltip title="Mark as read">
                        <IconButton
                          size="small"
                          onClick={(e) => handleMarkAsRead(notification.id, e)}
                          sx={{ ml: 1, p: 0.5, color: "text.secondary" }}
                        >
                          <DoneIcon fontSize="small" sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </ListItem>
                </React.Fragment>
              ))}
            </List>
          )}
        </Box>

        <Divider />
        <Box
          sx={{
            p: 1,
            textAlign: "center",
            bgcolor: "background.paper",
          }}
        >
          <Button
            size="small"
            fullWidth
            onClick={() => {
              handleClose();
              router.push("/notifications");
            }}
            sx={{ fontWeight: 600, borderRadius: 2 }}
          >
            View All Notifications
          </Button>
        </Box>
      </Popover>
    </>
  );
}
