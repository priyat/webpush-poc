import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken, getTokenFromRequest, createSuccessResponse, createErrorResponse } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);
    if (!token) {
      return createErrorResponse("Unauthorized", 401);
    }

    const payload = verifyToken(token);
    if (!payload) {
      return createErrorResponse("Invalid token", 401);
    }

    // Get all users except the requesting user (for selecting recipients)
    const users = await prisma.user.findMany({
      where: {
        id: {
          not: payload.userId,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return createSuccessResponse({
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
