"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Card,
  CardContent,
  FormControlLabel,
  Checkbox,
  Alert,
} from "@mui/material";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function AdminPage() {
  const { user, token, logout, isLoading } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | null>(null);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  // Redirect if not logged in or not superadmin
  useEffect(() => {
    if (!isLoading && (!user || user.role !== "SUPERADMIN")) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  // Load users on mount
  useEffect(() => {
    if (!isLoading && token) {
      loadUsers();
    }
  }, [isLoading, token]);

  const loadUsers = async () => {
    try {
      setIsLoadingUsers(true);
      const response = await fetch("/api/users/list", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data.data || []);
      }
    } catch (err) {
      console.error("Error loading users:", err);
      setMessage("Failed to load users");
      setMessageType("error");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleUserToggle = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setMessageType(null);

    console.log("📨 [Admin] Send message clicked");
    console.log(`  Title: "${title}"`);
    console.log(`  Content: "${content}"`);
    console.log(`  Recipients: ${Array.from(selectedUsers).join(", ")}`);

    if (!title.trim() || !content.trim()) {
      console.log("❌ [Admin] Title or content is empty");
      setMessage("Title and content are required");
      setMessageType("error");
      return;
    }

    if (selectedUsers.size === 0) {
      console.log("❌ [Admin] No recipients selected");
      setMessage("Please select at least one recipient");
      setMessageType("error");
      return;
    }

    setIsSending(true);

    try {
      const recipientIds = Array.from(selectedUsers);
      console.log(`🚀 [Admin] Sending message to ${recipientIds.length} recipient(s)...`);
      
      const response = await fetch("/api/messages/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          title,
          content,
          recipientIds,
        }),
      });

      console.log(`📥 [Admin] Response status: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log(`✅ [Admin] Message sent successfully:`, data.data);
        setMessage(
          `Message sent successfully to ${data.data.recipientCount} recipient(s) (Push: ${data.data.pushSuccessCount} sent, ${data.data.pushFailureCount} failed)`
        );
        setMessageType("success");
        setTitle("");
        setContent("");
        setSelectedUsers(new Set());
      } else {
        const error = await response.json();
        console.error(`❌ [Admin] Failed to send message:`, error);
        setMessage(error.error || "Failed to send message");
        setMessageType("error");
      }
    } catch (err) {
      // console.error("❌ [Admin] Error sending message:", err);
      setMessage("An error occurred while sending the message");
      setMessageType("error");
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  if (!user || user.role !== "SUPERADMIN") {
    return null;
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Typography variant="h4" gutterBottom>
            Admin Dashboard - Send Messages
          </Typography>
          <Button variant="contained" color="error" onClick={logout}>
            Logout
          </Button>
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3 }}>
          {/* Message Composition */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Compose Message
              </Typography>

              <Box component="form" onSubmit={handleSendMessage}>
                <TextField
                  fullWidth
                  label="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  margin="normal"
                  required
                />

                <TextField
                  fullWidth
                  label="Content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  margin="normal"
                  multiline
                  rows={6}
                  required
                />

                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  sx={{ mt: 2 }}
                  disabled={isSending}
                >
                  {isSending ? "Sending..." : "Send Message"}
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* User Selection */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Select Recipients ({selectedUsers.size} selected)
              </Typography>

              {isLoadingUsers ? (
                <Typography>Loading users...</Typography>
              ) : users.length === 0 ? (
                <Typography color="textSecondary">No users available</Typography>
              ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {users.map((u) => (
                    <FormControlLabel
                      key={u.id}
                      control={
                        <Checkbox
                          checked={selectedUsers.has(u.id)}
                          onChange={() => handleUserToggle(u.id)}
                        />
                      }
                      label={`${u.name} (${u.email})`}
                    />
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Container>
  );
}
