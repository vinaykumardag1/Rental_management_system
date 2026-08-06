import { ImageResponse } from "next/og";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0F172A 0%, #064E3B 100%)",
          borderRadius: "96px",
        }}
      >
        <div
          style={{
            width: "360px",
            height: "360px",
            borderRadius: "72px",
            background: "linear-gradient(135deg, #10B981 0%, #0D9488 50%, #06B6D4 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 20px 50px rgba(16, 185, 129, 0.4)",
          }}
        >
          <svg
            width="220"
            height="220"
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
      </div>
    ),
    {
      width: 512,
      height: 512,
    }
  );
}
