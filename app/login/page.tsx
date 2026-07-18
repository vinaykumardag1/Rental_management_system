"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  TextField,
  Typography,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Link,
} from "@mui/material";
import { Visibility, VisibilityOff, LockOutlined } from "@mui/icons-material";
import axios from "axios";
import { useAuthStore } from "@/lib/store";
import { useLanguage, LANGUAGE_OPTIONS } from "@/components/LanguageProvider";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const setAuth = useAuthStore((state) => state.setAuth);
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setError(null);
    setSubmitting(true);
    try {
      const response = await axios.post("/api/auth/login", data);
      const { user, accessToken } = response.data;
      
      // Update global auth store
      setAuth(user, accessToken);
      
      // Redirect to dashboard
      router.push("/dashboard");
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.error || "Login failed. Please check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        py: 4,
      }}
    >
      <Container maxWidth="xs">
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 3 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              bgcolor: "primary.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              mb: 1.5,
              boxShadow: "0 4px 10px rgba(99, 102, 241, 0.4)",
            }}
          >
            <LockOutlined />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: "text.primary", mb: 0.5 }}>
            {t.stayHubCrm}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t.signInToManage}
          </Typography>
        </Box>

        <Card sx={{ border: "1px solid #f1f5f9", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05)" }}>
          <CardContent sx={{ p: 4 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
              <select
                aria-label={t.language}
                value={language}
                onChange={(event) => setLanguage(event.target.value as typeof language)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Box>

            <form onSubmit={handleSubmit(onSubmit)}>
              <TextField
                {...register("email")}
                label={t.emailAddress}
                fullWidth
                margin="normal"
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                disabled={submitting}
                sx={{ mb: 2 }}
              />

              <TextField
                {...register("password")}
                label={t.password}
                type={showPassword ? "text" : "password"}
                fullWidth
                margin="normal"
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                disabled={submitting}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{ mb: 3 }}
              />

              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                disabled={submitting}
                sx={{ py: 1.5, mb: 2 }}
              >
                {submitting ? <CircularProgress size={24} color="inherit" /> : t.signIn}
              </Button>
            </form>

            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}>
              <Link href="#" variant="body2" color="primary" sx={{ fontWeight: 500, textDecoration: "none" }}>
                {t.forgotPassword}
              </Link>
              <Link href="/register" variant="body2" color="primary" sx={{ fontWeight: 600, textDecoration: "none" }}>
                {t.registerPgOwner}
              </Link>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
