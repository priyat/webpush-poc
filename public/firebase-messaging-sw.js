// Firebase Service Worker for handling background messages
// Notes:
// - Replace the placeholder config values below with your real Firebase values.
// - The service worker must be served from the site root: `/firebase-messaging-sw.js`.
// - Importing firebase scripts from the CDN can fail (network, adblocker, CSP).
//   We guard the imports so the SW script doesn't throw during evaluation.

try {
  // Use the compat builds which expose the global `firebase` namespace
  // (these are safe to use from a service worker script).
  importScripts("https://www.gstatic.com/firebasejs/9.22.1/firebase-app-compat.js");
  importScripts("https://www.gstatic.com/firebasejs/9.22.1/firebase-messaging-compat.js");
} catch (err) {
  // If importScripts fails the error will be logged but the worker will not crash
  // during evaluation (which would cause registration to fail).
  console.error("firebase importScripts failed in service worker:", err);
}

// IMPORTANT: replace the placeholder strings below with your actual Firebase config.
const firebaseConfig = {
  apiKey: "apikey",
  authDomain: "authDomain",
  projectId: "projectId",
  storageBucket: "storageBucket",
  messagingSenderId: "messagingSenderId",
  appId: "appId",
};

if (typeof firebase !== "undefined" && firebase && firebase.messaging) {
  try {
    firebase.initializeApp(firebaseConfig);
    const messaging = firebase.messaging();

    // Handle background messages
    // The payload shape can vary depending on how the message was sent (notification vs data-only).
    // Be defensive: if `payload.notification` is missing, try to build a notification from `payload.data`.
    messaging.onBackgroundMessage((payload) => {
      try {
        console.log("Background message received:", payload);

        // Build a reliable title/body fallback chain
        const notificationTitle =
          payload?.notification?.title ||
          payload?.data?.title ||
          payload?.data?.messageTitle ||
          "New message";

        const notificationBody =
          payload?.notification?.body ||
          payload?.data?.body ||
          payload?.data?.message ||
          "You have a new message.";

        const notificationOptions = {
          body: notificationBody,
          // icon: "/icon-192x192.png",
          // badge: "/badge-72x72.png",
          tag: payload?.data?.tag || "message-notification",
          requireInteraction: false,
          data: payload?.data || {},
        };

        // Try to show the notification and log any errors
        Promise.resolve()
          .then(() => self.registration.showNotification(notificationTitle, notificationOptions))
          .catch((err) => {
            console.error("Failed to show notification in SW:", err, { notificationTitle, notificationOptions });
          });
      } catch (err) {
        console.error("Unhandled error in onBackgroundMessage handler:", err);
      }
    });

    // Handle notification clicks
    self.addEventListener("notificationclick", (event) => {
      event.notification.close();

      const urlToOpen = new URL("/", self.location.origin).href;

      event.waitUntil(
        clients
          .matchAll({
            type: "window",
            includeUncontrolled: true,
          })
          .then((clientList) => {
            for (let i = 0; i < clientList.length; i++) {
              const client = clientList[i];
              if (client.url === urlToOpen && "focus" in client) {
                return client.focus();
              }
            }
            if (clients.openWindow) {
              return clients.openWindow(urlToOpen);
            }
          })
      );
    });
    
    // Fallback: listen for the raw 'push' event so we can handle messages
    // in case the firebase.messaging() compat handler doesn't display a notification
    self.addEventListener('push', (event) => {
      try {
        console.log('Push event received in service worker:', event);

        let payload = {};
        try {
          payload = event.data ? event.data.json() : {};
        } catch (err) {
          // event.data may not be JSON
          console.warn('Push event data not JSON, using text fallback', err);
          try {
            payload = { data: { message: event.data ? event.data.text() : '' } };
          } catch (inner) {
            payload = {};
          }
        }

        const title = payload?.notification?.title || payload?.data?.title || payload?.data?.messageTitle || 'New message';
        const body = payload?.notification?.body || payload?.data?.body || payload?.data?.message || '';
        const options = {
          body,
          tag: payload?.data?.tag || 'message-notification',
          data: payload?.data || {},
        };

        // Use event.waitUntil to ensure the SW stays alive while showing the notification
        event.waitUntil(
          self.registration.showNotification(title, options).catch((err) => {
            console.error('Failed to show notification from push event:', err, { title, options });
          })
        );
      } catch (err) {
        console.error('Unhandled error in push event handler:', err);
      }
    });
  } catch (err) {
    console.error("Firebase messaging initialization failed in SW:", err);
  }
} else {
  // If firebase isn't available (cdn blocked or offline) log a friendly message.
  console.warn(
    "Firebase not available in service worker. Background messaging will be disabled."
  );
}
