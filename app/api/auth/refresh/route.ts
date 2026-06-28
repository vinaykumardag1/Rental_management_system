import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken, signAccessToken } from "@/lib/jwt";

export async function POST(request: Request) {
  try {
    const refreshToken = (request as any).cookies?.get("refreshToken")?.value;

    if (!refreshToken) {
      return NextResponse.json({ error: "Refresh token is missing" }, { status: 401 });
    }

    // Verify token
    const payload = await verifyToken(refreshToken);
    if (!payload || !payload.id) {
      return NextResponse.json({ error: "Invalid refresh token" }, { status: 401 });
    }

    const userId = payload.id as string;

    // Verify user exists and status
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.status === "SUSPENDED") {
      return NextResponse.json({ error: "User inactive or suspended" }, { status: 401 });
    }

    // Sign new access token
    const userPayload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      isEmailVerified: user.isEmailVerified,
    };

    const accessToken = await signAccessToken(userPayload);

    const response = NextResponse.json({
      accessToken,
      user: userPayload,
    });

    // Update access token cookie
    response.cookies.set("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 3600, // 1 hour
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Token refresh error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
