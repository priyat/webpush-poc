"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { Box, Button, Container, Typography, Card, CardContent, Alert, Snackbar, SnackbarContent } from "@mui/material";
import { getDeviceToken, registerServiceWorker } from "@/lib/firebase";
import { useNotificationListener } from "@/hooks/useNotificationListener";

interface Notification {
  id: string;
  title: string;
  content: string;
  messageId: string;
  sentAt: string;
  readAt: string | null;
}

interface ToastMessage {
  title: string;
  body: string;
}

export default function DashboardPage() {
  const { user, token, logout, isLoading } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [deviceToken, setDeviceToken] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  // Initialize Firebase and register device
  useEffect(() => {
    const initializeFirebase = async () => {
      try {
        console.log("🚀 Starting Firebase initialization...");
        
        // Register service worker FIRST
        console.log("1️⃣  Step 1: Registering service worker");
        await registerServiceWorker();

        // Get device token AFTER service worker is registered
        console.log("2️⃣  Step 2: Getting FCM device token");
        const token = await getDeviceToken();
        
        if (token) {
          setDeviceToken(token);
          console.log("✅ Device token obtained successfully");

          // Register device token with backend
          if (!isLoading) {
            console.log("3️⃣  Step 3: Registering token with backend");
            const response = await fetch("/api/devices/register-token", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
              body: JSON.stringify({ deviceToken: token }),
            });
            
            if (response.ok) {
              console.log("✅ Token registered with backend");
            } else {
              console.error("❌ Failed to register token with backend:", response.statusText);
            }
          }
        } else {
          console.warn("⚠️ No device token obtained - push notifications may not work");
          setError("Could not enable push notifications. Check console for details.");
        }
      } catch (err) {
        console.error("❌ Firebase initialization error:", err);
        setError("Failed to enable push notifications");
      }
    };

    if (!isLoading) {
      initializeFirebase();
    }
  }, [isLoading]);

  // Fetch unread notifications on load
  useEffect(() => {
    if (!isLoading && token) {
      fetchNotifications();
    }
  }, [isLoading, token]);

  // Fetch notifications from API
  const fetchNotifications = useCallback(async () => {
    try {
      setIsLoadingNotifications(true);
      const response = await fetch("/api/notifications/unread", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setNotifications(data.data || []);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setIsLoadingNotifications(false);
    }
  }, []);

  // Listen for foreground notifications using the custom hook
  useNotificationListener(
    useCallback(
      (payload) => {
        console.log("📨 Dashboard received FCM notification:", payload);

        // Extract notification title and body
        const title = payload?.notification?.title || "New Message";
        const body = payload?.notification?.body || "";

        console.log(`📢 Showing toast: "${title}" - "${body}"`);
        
        // Show toast immediately
        setToastMessage({ title, body });
        setToastOpen(true);

        // Fetch updated notifications after a brief delay to ensure backend has saved the message
        setTimeout(() => {
          console.log("🔄 Fetching updated notifications from API");
          fetchNotifications();
        }, 500);
      },
      [fetchNotifications]
    )
  );

  if (isLoading) {
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Box>
            <Typography variant="h4" gutterBottom>
              Welcome, {user.name}!
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Email: {user.email}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Role: {user.role}
            </Typography>
          </Box>
          <Button variant="contained" color="error" onClick={logout}>
            Logout
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {!deviceToken && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              ⚠️ Push Notifications Not Enabled
            </Typography>
            <Typography variant="body2">
              To receive instant notifications, you need to grant notification permission:
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, fontFamily: "monospace", fontSize: "12px" }}>
              1. Click the <strong>lock icon</strong> next to the URL<br />
              2. Find "Notifications" and set to <strong>"Allow"</strong><br />
              3. <strong>Refresh this page</strong> (F5)<br />
              4. Click "Allow" when prompted
            </Typography>
          </Alert>
        )}

        {deviceToken && (
          <Alert severity="success" sx={{ mb: 2 }}>
            ✅ Push notifications are enabled
          </Alert>
        )}

        <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
          Notifications ({notifications.length})
        </Typography>

        {isLoadingNotifications ? (
          <Typography>Loading notifications...</Typography>
        ) : notifications.length === 0 ? (
          <Typography color="textSecondary">No notifications</Typography>
        ) : (
          <Box sx={{ display: "grid", gap: 2 }}>
            {notifications.map((notification) => (
              <Card key={notification.id}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {notification.title}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    {notification.content}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {new Date(notification.sentAt).toLocaleString()}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}

        {/* Toast for foreground notifications */}
        <Snackbar
          open={toastOpen}
          autoHideDuration={6000}
          onClose={() => setToastOpen(false)}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <SnackbarContent
            message={
              toastMessage ? `📨 ${toastMessage.title}: ${toastMessage.body}` : ""
            }
            sx={{
              backgroundColor: "#1976d2",
              color: "#fff",
              fontWeight: 500,
              "& .MuiSnackbarContent-message": {
                fontSize: "14px",
              },
            }}
          />
        </Snackbar>
      </Box>
    </Container>
  );
}
