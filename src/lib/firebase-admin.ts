import * as admin from "firebase-admin";

let initializedApp: any = null;

// Initialize Firebase Admin SDK with lazy loading to avoid re-init issues
export function getFirebaseApp() {
  if (initializedApp) {
    return initializedApp;
  }

  if (admin.apps.length > 0) {
    initializedApp = admin.app();
    return initializedApp;
  }

  // First initialization
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

  // Support both escaped "\\n" sequences and actual newlines in env var
  let privateKey: string | undefined = undefined;
  if (rawPrivateKey) {
    privateKey = rawPrivateKey.includes("\\n")
      ? rawPrivateKey.replace(/\\n/g, "\n")
      : rawPrivateKey;
    privateKey = privateKey.trim();
  }

  if (!projectId || !clientEmail || !privateKey) {
    // Fail fast with clear instructions
    const missing: string[] = [];
    if (!projectId) missing.push("FIREBASE_PROJECT_ID");
    if (!clientEmail) missing.push("FIREBASE_CLIENT_EMAIL");
    if (!privateKey) missing.push("FIREBASE_PRIVATE_KEY");
    throw new Error(
      `Missing Firebase admin credentials: ${missing.join(", ")}. ` +
        "Set these environment variables or provide a service account JSON via GOOGLE_APPLICATION_CREDENTIALS."
    );
  }

  try {
    console.log("🔐 Initializing Firebase Admin SDK with explicit credential config...");

    const cert = admin.credential.cert({
      projectId,
      privateKey,
      clientEmail,
    } as any);

    initializedApp = admin.initializeApp({
      credential: cert,
      projectId,
    });

    console.log("✅ Firebase Admin SDK initialized successfully");
    console.log(`   Project: ${initializedApp.options.projectId}`);

    return initializedApp;
  } catch (error) {
    console.error("❌ Firebase Admin SDK initialization failed:", error);
    throw error;
  }
}

export const firebaseAdmin = admin;

/**
 * Send push notifications using Firebase Admin SDK v1 REST API directly
 * This bypasses potential SDK routing issues by using Google Auth Library
 */
export async function sendPushNotificationViaV1API(
  deviceTokens: string[],
  title: string,
  body: string,
  data?: Record<string, string>
) {
  if (deviceTokens.length === 0) {
    console.log("⚠️  [FCM-V1] No device tokens provided");
    return { success: 0, failure: 0 };
  }

  try {
    const { GoogleAuth } = await import("google-auth-library");

    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

    let privateKey = rawPrivateKey?.includes("\\n")
      ? rawPrivateKey.replace(/\\n/g, "\n")
      : rawPrivateKey;

    const auth = new GoogleAuth({
      credentials: {
        type: "service_account",
        project_id: projectId,
        private_key_id: "",
        private_key: privateKey,
        client_email: clientEmail,
        client_id: "",
        token_uri: "https://oauth2.googleapis.com/token",
      },
      scopes: ["https://www.googleapis.com/auth/cloud-platform"],
    } as any);

    const client = await auth.getClient();
    
    console.log(`📤 [FCM-V1] Sending to ${deviceTokens.length} device(s)...`);

    const results = [];

    // Send to each token individually to track success/failure per token
    for (const token of deviceTokens) {
      try {
        const response = (await (client as any).request({
          url: `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
          method: "POST",
          data: {
            message: {
              token,
              notification: {
                title,
                body,
              },
              data: data || {},
              webpush: {
                notification: {
                  title,
                  body,
                },
              },
            },
          },
        })) as any;

        console.log(`✅ [FCM-V1] Sent to ${token.substring(0, 20)}...`);
        results.push({ token, success: true, messageId: response.data?.name });
      } catch (tokenError: any) {
        console.warn(`❌ [FCM-V1] Failed to send to ${token.substring(0, 20)}...`, tokenError?.message);
        results.push({ token, success: false, error: tokenError?.message });
      }
    }

    const success = results.filter((r) => r.success).length;
    const failure = results.filter((r) => !r.success).length;

    console.log(`✅ [FCM-V1] Send complete - Success: ${success}, Failure: ${failure}`);
    return { success, failure };
  } catch (error) {
    console.error("❌ [FCM-V1] Error sending push notifications:", error);
    throw error;
  }
}

export async function sendPushNotification(
  deviceTokens: string[],
  title: string,
  body: string,
  data?: Record<string, string>
) {
  if (deviceTokens.length === 0) {
    console.log("⚠️  [FCM] No device tokens provided");
    return { success: 0, failure: 0 };
  }

  try {
    console.log(`🔔 [FCM] Preparing to send push notification to ${deviceTokens.length} device(s)`);
    console.log(`📬 [FCM] Message: "${title}" - "${body}"`);
    
    const message = {
      notification: {
        title,
        body,
      },
      data: data || {},
      webpush: {
        notification: {
          title,
          body,
          // icon: "/icon-192x192.png",
          // badge: "/badge-72x72.png",
        },
      },
    };

    console.log(`📤 [FCM] Calling admin.messaging().sendMulticast()...`);
    // Log helpful environment and SDK info for debugging
    const app = getFirebaseApp();
    try {
      console.log("🔎 [FCM] Admin app options:", app.options || {});
    } catch (err) {
      console.warn("⚠️ [FCM] Could not read app.options:", err);
    }
    console.log("🌐 [ENV] HTTPS_PROXY:", process.env.HTTPS_PROXY || process.env.https_proxy || null);
    console.log("🌐 [ENV] HTTP_PROXY:", process.env.HTTP_PROXY || process.env.http_proxy || null);

    // Send to multiple devices with retry logic
    let response: any;
    let retries = 0;
    const maxRetries = 2;
    
    while (retries <= maxRetries) {
      try {
        console.log(`[FCM] Attempt ${retries + 1}/${maxRetries + 1}...`);
        
        response = await admin.messaging(app).sendMulticast({
          tokens: deviceTokens,
          ...message,
        } as any);
        
        // Success — break out of retry loop
        break;
      } catch (sendError) {
        const se: any = sendError;
        const errorMsg = se.message || String(sendError);
        
        // Check if it's a DNS/network error worth retrying
        if (
          (errorMsg.includes("404") && errorMsg.includes("google.com")) ||
          errorMsg.includes("ENOTFOUND") ||
          errorMsg.includes("ECONNREFUSED")
        ) {
          retries++;
          if (retries <= maxRetries) {
            console.warn(`⚠️  [FCM] Network/DNS error on attempt ${retries}, retrying in 1s...`);
            await new Promise((resolve) => setTimeout(resolve, 1000));
            continue; // Retry
          }
        }
        
        // Non-retryable error — log and rethrow
        console.error("❌ [FCM] sendMulticast failed:", sendError);
        try {
          console.error("❌ [FCM] sendError.code:", se.code);
          console.error("❌ [FCM] sendError.message:", se.message);
          console.error("❌ [FCM] sendError.response:", se.response || se.errorInfo || null);
        } catch (innerErr) {
          console.error("❌ [FCM] Failed to extract sendError details:", innerErr);
        }
        throw sendError;
      }
    }

    console.log(`✅ [FCM] Send result - Success: ${response.successCount}, Failure: ${response.failureCount}`);
    
    if (response.failureCount > 0) {
      console.warn(`⚠️  [FCM] Some messages failed:`, response.responses.filter((r: any) => !r.success));
    }

    return {
      success: response.successCount,
      failure: response.failureCount,
    };
  } catch (error) {
    console.error("❌ [FCM] Error sending push notification:", error);
    throw error;
  }
}

export async function sendPushNotificationToUser(
  userId: string,
  title: string,
  body: string,
  data?: Record<string, string>
) {
  try {
    const prisma = await import("./prisma").then((m) => m.default);
    const deviceTokens = await prisma.deviceToken.findMany({
      where: {
        userId,
        isActive: true,
      },
      select: {
        token: true,
      },
    });

    if (deviceTokens.length === 0) {
      return { success: 0, failure: 0 };
    }

    const tokens = deviceTokens.map((dt: any) => dt.token);
    return await sendPushNotification(tokens, title, body, data);
  } catch (error) {
    console.error("Error sending push notification to user:", error);
    throw error;
  }
}
