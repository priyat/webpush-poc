import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken, getTokenFromRequest, createSuccessResponse, createErrorResponse } from "@/lib/auth";
import { sendPushNotificationViaV1API } from "@/lib/firebase-admin";

export async function POST(request: NextRequest) {
  try {
    console.log("📨 [API] Message send request received");
    
    const token = getTokenFromRequest(request);
    if (!token) {
      console.log("❌ [API] No token provided");
      return createErrorResponse("Unauthorized", 401);
    }

    const payload = verifyToken(token);
    if (!payload) {
      console.log("❌ [API] Invalid token");
      return createErrorResponse("Invalid token", 401);
    }

    console.log(`✓ [API] Authenticated as user: ${payload.userId}`);

    // Only superadmin can create messages
    if (payload.role !== "SUPERADMIN") {
      console.log(`❌ [API] User ${payload.userId} is not SUPERADMIN (role: ${payload.role})`);
      return createErrorResponse("Only superadmin can create messages", 403);
    }

    const body = await request.json();
    const { title, content, recipientIds } = body;

    console.log(`📝 [API] Message details:`, { title, content, recipientCount: recipientIds?.length });

    if (!title || !content || !recipientIds || !Array.isArray(recipientIds)) {
      console.log("❌ [API] Missing or invalid message fields");
      return createErrorResponse("Title, content, and recipientIds are required");
    }

    if (recipientIds.length === 0) {
      console.log("❌ [API] No recipients selected");
      return createErrorResponse("At least one recipient is required");
    }

    console.log(`👥 [API] Creating message for ${recipientIds.length} recipient(s): ${recipientIds.join(", ")}`);

    // Create message
    const message = await prisma.message.create({
      data: {
        title,
        content,
        createdBy: payload.userId,
        recipients: {
          create: recipientIds.map((userId: string) => ({
            userId,
          })),
        },
      },
      include: {
        recipients: true,
      },
    });

    console.log(`✅ [API] Message created with ID: ${message.id}`);

    // Create notifications for each recipient
    const notifications = await prisma.notification.createMany({
      data: recipientIds.map((userId: string) => ({
        userId,
        messageId: message.id,
      })),
    });

    console.log(`✅ [API] Created ${notifications.count} notification records`);

    // Send push notifications to logged-in users
    console.log("🚀 [API] Attempting to send FCM push notifications...");
    let successCount = 0;
    let failureCount = 0;

    for (const recipientId of recipientIds) {
      try {
        console.log(`🔍 [API] Looking for device tokens for user: ${recipientId}`);
        
        const deviceTokens = await prisma.deviceToken.findMany({
          where: {
            userId: recipientId,
            isActive: true,
          },
          select: {
            token: true,
          },
        });

        console.log(`📱 [API] Found ${deviceTokens.length} device token(s) for user ${recipientId}`);

        if (deviceTokens.length > 0) {
          const tokens = deviceTokens.map((dt: any) => dt.token);
          console.log(`📤 [API] Sending FCM notification to ${tokens.length} device(s) using v1 API...`);
          
          const result = await sendPushNotificationViaV1API(tokens, title, content, {
            messageId: message.id,
            type: "message",
          });
          
          console.log(`✅ [API] FCM send result:`, { success: result.success, failure: result.failure });
          successCount += result.success;
          failureCount += result.failure;
        } else {
          console.log(`⚠️  [API] No active device tokens found for user ${recipientId}`);
        }
      } catch (pushError) {
        console.error(`❌ [API] Error sending push to user ${recipientId}:`, pushError);
        failureCount++;
        // Continue even if push fails - notification will be available when user logs in
      }
    }

    console.log(`📊 [API] Push notification summary:`, { successCount, failureCount, recipientCount: recipientIds.length });

    return createSuccessResponse(
      {
        message: "Message created and sent successfully",
        data: {
          messageId: message.id,
          recipientCount: recipientIds.length,
          notificationsCreated: notifications.count,
          pushSuccessCount: successCount,
          pushFailureCount: failureCount,
        },
      },
      201
    );
  } catch (error) {
    console.error("❌ [API] Message creation error:", error);
    return createErrorResponse("Internal server error", 500);
  }
}
