"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useEffect } from "react";
import { Box, Button, Container, Typography } from "@mui/material";

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user) {
      if (user.role === "SUPERADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, isLoading, router]);

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          textAlign: "center",
          gap: 3,
        }}
      >
        <Typography variant="h3" component="h1" gutterBottom>
          Web Push Notification POC
        </Typography>

        <Typography variant="h6" color="textSecondary" paragraph>
          A demonstration of Firebase web push notifications with user roles and messaging
        </Typography>

        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => router.push("/login")}
          >
            Login
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => router.push("/register")}
          >
            Register
          </Button>
        </Box>

        <Typography variant="body2" color="textSecondary" sx={{ mt: 4 }}>
          Features:
        </Typography>
        <Typography variant="body2" color="textSecondary">
          ✓ User registration and authentication<br/>
          ✓ Superadmin messaging system<br/>
          ✓ Real-time web push notifications<br/>
          ✓ Offline notification delivery<br/>
        </Typography>
      </Box>
    </Container>
  );
}
