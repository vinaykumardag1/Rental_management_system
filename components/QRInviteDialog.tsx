import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  ContentCopy as CopyIcon,
  Check as CheckIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import QRCode from "qrcode";

interface QRInviteDialogProps {
  open: boolean;
  onClose: () => void;
  inviteUrl: string;
  roomNumber?: string;
  pgName?: string;
}

export default function QRInviteDialog({
  open,
  onClose,
  inviteUrl,
  roomNumber,
  pgName,
}: QRInviteDialogProps) {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (inviteUrl) {
      QRCode.toDataURL(inviteUrl, {
        width: 280,
        margin: 2,
        color: {
          dark: "#0f172a", // Slate 900
          light: "#ffffff",
        },
      })
        .then((url) => setQrCodeDataUrl(url))
        .catch((err) => console.error("Error generating QR code:", err));
    }
  }, [inviteUrl]);

  const handleCopyLink = () => {
    if (inviteUrl) {
      navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!qrCodeDataUrl) return;
    const link = document.createElement("a");
    link.href = qrCodeDataUrl;
    link.download = `invite-qr-room-${roomNumber || "general"}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Code - Room ${roomNumber || "General"}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
              background-color: #fff;
              color: #0f172a;
            }
            .card {
              border: 4px solid #1e3a8a;
              border-radius: 24px;
              padding: 50px 40px;
              text-align: center;
              max-width: 420px;
              box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            }
            .header-badge {
              display: inline-block;
              background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
              color: white;
              padding: 8px 16px;
              border-radius: 50px;
              font-size: 14px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 1px;
              margin-bottom: 20px;
            }
            h1 {
              font-size: 28px;
              font-weight: 800;
              margin: 0 0 10px 0;
              color: #0f172a;
            }
            h2 {
              font-size: 22px;
              font-weight: 700;
              color: #2563eb;
              margin: 0 0 20px 0;
            }
            p {
              font-size: 15px;
              color: #475569;
              margin: 0 0 30px 0;
              line-height: 1.5;
            }
            .qr-container {
              display: inline-block;
              border: 1px solid #e2e8f0;
              border-radius: 16px;
              padding: 15px;
              background: #f8fafc;
              margin-bottom: 30px;
            }
            .qr-img {
              width: 260px;
              height: 260px;
              display: block;
            }
            .footer {
              font-size: 12px;
              color: #94a3b8;
              border-top: 1px solid #f1f5f9;
              padding-top: 20px;
              font-weight: 500;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header-badge">${pgName || "PG Property"}</div>
            ${roomNumber ? `<h2>Room ${roomNumber} Invite</h2>` : `<h1>Welcome to ${pgName || "our PG"}</h1>`}
            <p>Scan this QR code with your mobile camera to quickly fill out the tenant registration form.</p>
            <div class="qr-container">
              <img class="qr-img" src="${qrCodeDataUrl}" alt="QR Code" />
            </div>
            <div class="footer">
              Powered by Rental Management System
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth sx={{ backdropFilter: "blur(4px)" }}>
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 700 }}>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          {roomNumber ? `Room ${roomNumber} Invite` : "Property Invite Link"}
        </Typography>
        <IconButton onClick={onClose} size="small" sx={{ color: "text.secondary" }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <DialogContent sx={{ px: 3, pb: 2 }}>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {roomNumber
              ? `Generate and share this invite for Room ${roomNumber}. Scanning this pre-allocates this room for the tenant.`
              : "Share this link or QR code with prospective tenants to register at your property."}
          </Typography>

          <Box
            sx={{
              p: 2,
              borderRadius: 4,
              bgcolor: "#f8fafc",
              border: "1px dashed",
              borderColor: "divider",
              mb: 3,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              boxShadow: "inset 0 2px 4px 0 rgba(0, 0, 0, 0.02)",
            }}
          >
            {qrCodeDataUrl ? (
              <Box component="img" src={qrCodeDataUrl} alt="QR Code" sx={{ width: 240, height: 240, borderRadius: 2 }} />
            ) : (
              <Box sx={{ width: 240, height: 240, display: "flex", justifyContent: "center", alignItems: "center" }}>
                <Typography color="text.secondary">Generating QR Code...</Typography>
              </Box>
            )}
          </Box>

          <Box
            sx={{
              display: "flex",
              width: "100%",
              alignItems: "center",
              bgcolor: "#f1f5f9",
              borderRadius: 2,
              p: 1.5,
              mb: 2.5,
            }}
          >
            <Typography
              variant="body2"
              sx={{
                flexGrow: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                textAlign: "left",
                fontFamily: "monospace",
                color: "text.primary",
                px: 1,
              }}
            >
              {inviteUrl}
            </Typography>
            <Tooltip title={copied ? "Copied!" : "Copy Link"}>
              <IconButton onClick={handleCopyLink} size="small" color={copied ? "success" : "default"}>
                {copied ? <CheckIcon fontSize="small" /> : <CopyIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0, justifyContent: "space-between" }}>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<PrintIcon />}
          onClick={handlePrint}
          sx={{ borderRadius: 2 }}
        >
          Print Card
        </Button>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDownload}
            sx={{ borderRadius: 2 }}
          >
            Download
          </Button>
          <Button variant="contained" onClick={onClose} sx={{ borderRadius: 2 }}>
            Done
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
