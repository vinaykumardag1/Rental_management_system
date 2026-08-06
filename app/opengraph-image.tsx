import { ImageResponse } from "next/og";

export const alt = "RentPGMS | PG & Co-Living Management Software";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0F172A",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(16, 185, 129, 0.25) 0%, transparent 40%), radial-gradient(circle at 15% 80%, rgba(245, 158, 11, 0.2) 0%, transparent 40%)",
          padding: "60px 70px",
          boxSizing: "border-box",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {/* Main Card Frame */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            border: "2px solid rgba(255, 255, 255, 0.12)",
            borderRadius: "28px",
            padding: "50px",
            boxSizing: "border-box",
          }}
        >
          {/* Header Branding */}
          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            {/* Logo Emblem Box */}
            <div
              style={{
                width: "90px",
                height: "90px",
                borderRadius: "22px",
                background: "linear-gradient(135deg, #10B981 0%, #0D9488 50%, #06B6D4 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 10px 25px rgba(16, 185, 129, 0.3)",
              }}
            >
              <svg
                width="54"
                height="54"
                viewBox="0 0 100 100"
                fill="none"
              >
                <path
                  d="M50 18 L80 42 V82 C80 85 77 88 73 88 H27 C23 88 20 85 20 82 V42 L50 18 Z"
                  fill="rgba(255, 255, 255, 0.2)"
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="42" y="55" width="16" height="25" rx="4" fill="#F59E0B" />
                <circle cx="50" cy="40" r="6" fill="#FEF08A" />
              </svg>
            </div>

            {/* Brand Title */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: "56px", fontWeight: 900, letterSpacing: "-1px" }}>
                <span style={{ color: "#F59E0B" }}>Rent</span>
                <span style={{ color: "#10B981" }}>PGMS</span>
              </div>
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: 800,
                  color: "#F59E0B",
                  letterSpacing: "3px",
                  marginTop: "2px",
                }}
              >
                SIMPLIFYING PG & RENT MANAGEMENT
              </span>
            </div>
          </div>

          {/* Main Headline */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "20px" }}>
            <span
              style={{
                fontSize: "42px",
                fontWeight: 800,
                color: "#F8FAFC",
                lineHeight: "1.2",
              }}
            >
              Effortless PG & Co-Living Operations
            </span>
            <span
              style={{
                fontSize: "20px",
                fontWeight: 500,
                color: "#94A3B8",
              }}
            >
              Automate rent collection, tenant onboarding, WhatsApp reminders, and room management.
            </span>
          </div>

          {/* Feature Pill Badges */}
          <div style={{ display: "flex", alignItems: "center", gap: "20px", marginTop: "20px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(16, 185, 129, 0.4)",
                borderRadius: "14px",
                padding: "12px 20px",
                color: "#E2E8F0",
                fontSize: "17px",
                fontWeight: 700,
              }}
            >
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#10B981" }} />
              WhatsApp Reminders
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(245, 158, 11, 0.4)",
                borderRadius: "14px",
                padding: "12px 20px",
                color: "#E2E8F0",
                fontSize: "17px",
                fontWeight: 700,
              }}
            >
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#F59E0B" }} />
              Auto Rent Invoices
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(6, 182, 212, 0.4)",
                borderRadius: "14px",
                padding: "12px 20px",
                color: "#E2E8F0",
                fontSize: "17px",
                fontWeight: 700,
              }}
            >
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#06B6D4" }} />
              Multi-Property CRM
            </div>
          </div>

          {/* Footer URL */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "16px",
              borderTop: "1px solid rgba(255, 255, 255, 0.08)",
              paddingTop: "16px",
            }}
          >
            <span style={{ fontSize: "20px", fontWeight: 700, color: "#10B981" }}>
              https://rentpgms.com
            </span>
            <span style={{ fontSize: "16px", fontWeight: 600, color: "#64748B" }}>
              Free Trial Available
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
