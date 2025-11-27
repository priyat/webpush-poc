import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken, getTokenFromRequest, createSuccessResponse, createErrorResponse } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);
    if (!token) {
      return createErrorResponse("Unauthorized", 401);
    }

    const payload = verifyToken(token);
    if (!payload) {
      return createErrorResponse("Invalid token", 401);
    }

    const body = await request.json();
    const { deviceToken } = body;

    if (!deviceToken) {
      return createErrorResponse("Device token is required");
    }

    // Check if token already exists for another user and update
    const existingToken = await prisma.deviceToken.findUnique({
      where: { token: deviceToken },
    });

    if (existingToken && existingToken.userId !== payload.userId) {
      // Deactivate old token
      await prisma.deviceToken.update({
        where: { token: deviceToken },
        data: { isActive: false },
      });
    }

    // Create or update device token
    const dt = await prisma.deviceToken.upsert({
      where: { token: deviceToken },
      create: {
        token: deviceToken,
        userId: payload.userId,
        isActive: true,
      },
      update: {
        userId: payload.userId,
        isActive: true,
        updatedAt: new Date(),
      },
    });

    return createSuccessResponse({
      message: "Device token registered",
      data: dt,
    });
  } catch (error) {
    console.error("Device token registration error:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
