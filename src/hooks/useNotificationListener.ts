import { useEffect } from "react";
import { messaging } from "@/lib/firebase";
import { onMessage } from "firebase/messaging";

interface NotificationPayload {
  notification?: {
    title?: string;
    body?: string;
  };
  data?: Record<string, any>;
}

/**
 * Hook to listen for foreground Firebase Cloud Messaging notifications
 * This sets up the listener only once, regardless of re-renders
 */
export function useNotificationListener(
  onNotification: (payload: NotificationPayload) => void
) {
  useEffect(() => {
    console.log("🎧 Setting up FCM foreground listener...");
    
    // Set up the foreground message listener
    let unsubscribe: (() => void) | null = null;

    try {
      if (!messaging) {
        console.error("❌ Firebase Messaging not available - listener not set up");
        return;
      }

      unsubscribe = onMessage(messaging, (payload) => {
        console.log("📬 FCM Foreground message received:", payload);
        console.log("📬 Notification title:", payload?.notification?.title);
        console.log("📬 Notification body:", payload?.notification?.body);
        
        // Call the callback with the payload
        onNotification(payload);
      });

      console.log("✅ FCM foreground listener set up successfully");
    } catch (error) {
      console.error("❌ Error setting up FCM listener:", error);
    }

    // Cleanup: unsubscribe when component unmounts
    return () => {
      console.log("🧹 Cleaning up FCM listener");
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [onNotification]);
}

