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

    // Get unread notifications for the user
    const notifications = await prisma.notification.findMany({
      where: {
        userId: payload.userId,
        read: false,
      },
      include: {
        message: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Mark as read
    if (notifications.length > 0) {
      await prisma.notification.updateMany({
        where: {
          userId: payload.userId,
          read: false,
        },
        data: {
          read: true,
          readAt: new Date(),
        },
      });
    }

    return createSuccessResponse({
      count: notifications.length,
      data: notifications.map((n) => ({
        id: n.id,
        title: n.message.title,
        content: n.message.content,
        messageId: n.messageId,
        sentAt: n.sentAt,
        readAt: n.readAt,
      })),
    });
  } catch (error) {
    console.error("Get notifications error:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
