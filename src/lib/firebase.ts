import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

console.log("Firebase config loaded. Project ID:", firebaseConfig.projectId);

// Initialize Firebase
const app = initializeApp(firebaseConfig);
console.log("Firebase app initialized");

// Get Firebase Messaging instance
let messaging: any = null;
try {
  messaging = getMessaging(app);
  console.log("Firebase Messaging initialized");
} catch (error) {
  console.error("Failed to initialize Firebase Messaging:", error);
}

export { messaging };

// Request notification permission and get device token
export async function getDeviceToken(): Promise<string | null> {
  try {
    // Check if notification is supported
    if (!("serviceWorker" in navigator)) {
      console.log("❌ Service Workers not supported");
      return null;
    }

    console.log("✓ Service Workers are supported");

    // Check if service worker is already registered
    const registrations = await navigator.serviceWorker.getRegistrations();
    console.log(`✓ Found ${registrations.length} service worker registration(s)`);

    if (registrations.length === 0) {
      console.warn("⚠️ No service worker found - registering now...");
      await registerServiceWorker();
    }

    // Request notification permission
    console.log("🔔 Current notification permission:", Notification.permission);
    
    let permission = Notification.permission;
    
    // Only request if not already decided
    if (permission === "default") {
      console.log("📋 Requesting notification permission from user...");
      permission = await Notification.requestPermission();
      console.log("🔔 User responded to permission request:", permission);
    }
    
    if (permission !== "granted") {
      console.error("❌ Notification permission denied or dismissed");
      console.error("💡 Please allow notifications:");
      console.error("   1. Click the lock icon next to localhost:3000 in the address bar");
      console.error("   2. Set Notifications to 'Allow'");
      console.error("   3. Refresh the page");
      return null;
    }
    
    console.log("✅ Notification permission granted!");

    if (!messaging) {
      console.error("❌ Firebase Messaging not initialized");
      return null;
    }

    // Get device token
    console.log("📝 Requesting FCM token...");
    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    });

    console.log("✅ FCM token obtained:", token?.substring(0, 20) + "...");
    return token;
  } catch (error) {
    console.error("❌ Error getting device token:", error);
    return null;
  }
}

// Listen to foreground messages
export function listenToForegroundMessages(
  callback: (data: any) => void
) {
  onMessage(messaging, (payload) => {
    console.log("Foreground message received:", payload);
    callback(payload);
  });
}

// Register service worker
export async function registerServiceWorker() {
  try {
    if ("serviceWorker" in navigator) {
      console.log("📋 Registering service worker: /firebase-messaging-sw.js");
      const registration = await navigator.serviceWorker.register(
        "/firebase-messaging-sw.js"
      );
      console.log("✅ Service Worker registered successfully:", registration);
      return registration;
    }
  } catch (error) {
    console.error("❌ Service Worker registration failed:", error);
  }
}
