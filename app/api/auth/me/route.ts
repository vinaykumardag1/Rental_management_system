import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  email: z.string().email("Invalid email format").optional(),
  phone: z.string().nullable().optional(),
  currentPassword: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
});

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        isEmailVerified: true,
        phone: true,
        createdAt: true,
        ownedPGs: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
            allowedFeatures: true,
            owner: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        managedPGs: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
            allowedFeatures: true,
            owner: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        tenantProfile: {
          select: {
            id: true,
            pgId: true,
            bedId: true,
            status: true,
          },
        },
        staffProfile: {
          select: {
            id: true,
            pgId: true,
            role: true,
          },
        },
      },
    });

    if (!user) {
      const response = NextResponse.json(
        { error: "Session expired or user no longer exists" },
        { status: 401 }
      );
      response.cookies.delete("accessToken");
      response.cookies.delete("refreshToken");
      return response;
    }

    // Get active subscription if PG_OWNER
    let subscription = null;
    if (user.role === "PG_OWNER") {
      subscription = await prisma.subscription.findFirst({
        where: { userId: user.id, status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json({ user, subscription });
  } catch (error: any) {
    console.error("Fetch me error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const userRole = request.headers.get("x-user-role");

    if (!userId || !userRole) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    // Restrict profile updates to SUPER_ADMIN, PG_OWNER, and MANAGER roles
    if (userRole !== "SUPER_ADMIN" && userRole !== "PG_OWNER" && userRole !== "MANAGER") {
      return NextResponse.json({ error: "Access denied: tenants and staff profiles cannot be modified here" }, { status: 403 });
    }

    const body = await request.json();
    const result = updateProfileSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues.map((issue) => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const data = result.data;

    // Fetch the current user to verify password and email
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      const response = NextResponse.json(
        { error: "Session expired or user no longer exists" },
        { status: 401 }
      );
      response.cookies.delete("accessToken");
      response.cookies.delete("refreshToken");
      return response;
    }

    // Check email uniqueness if email is changing
    if (data.email && data.email !== user.email) {
      const emailTaken = await prisma.user.findUnique({
        where: { email: data.email },
      });
      if (emailTaken) {
        return NextResponse.json(
          { error: "A user with this email address already exists" },
          { status: 400 }
        );
      }
    }

    // Prepare update payload
    const userUpdateData: any = {};
    if (data.name !== undefined) userUpdateData.name = data.name;
    if (data.email !== undefined) userUpdateData.email = data.email;
    if (data.phone !== undefined) userUpdateData.phone = data.phone;

    // Handle password change
    if (data.password) {
      if (!data.currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to change password" },
          { status: 400 }
        );
      }

      const isPasswordValid = await bcrypt.compare(data.currentPassword, user.passwordHash);
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: "Incorrect current password" },
          { status: 400 }
        );
      }

      const salt = await bcrypt.genSalt(10);
      userUpdateData.passwordHash = await bcrypt.hash(data.password, salt);
    }

    // Update the database record
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: userUpdateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        isEmailVerified: true,
        phone: true,
        createdAt: true,
        ownedPGs: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
            allowedFeatures: true,
            owner: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        managedPGs: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
            allowedFeatures: true,
            owner: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        tenantProfile: {
          select: {
            id: true,
            pgId: true,
            bedId: true,
            status: true,
          },
        },
        staffProfile: {
          select: {
            id: true,
            pgId: true,
            role: true,
          },
        },
      },
    });

    // Fetch active subscription if PG_OWNER
    let subscription = null;
    if (updatedUser.role === "PG_OWNER") {
      subscription = await prisma.subscription.findFirst({
        where: { userId: updatedUser.id, status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json({ user: updatedUser, subscription });
  } catch (error: any) {
    console.error("Update profile error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
