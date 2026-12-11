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
import { Visibility, VisibilityOff } from "@mui/icons-material";
import axios from "axios";
import { useAuthStore } from "@/lib/store";
import { useLanguage, LANGUAGE_OPTIONS } from "@/components/LanguageProvider";
import Logo from "@/components/Logo";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const { language, setLanguage, t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError(null);
      const res = await axios.post("/api/auth/login", data);
      setAuth(res.data.user, res.data.accessToken || res.data.token || null);
      useAuthStore.getState().setActivePg(res.data.activePg || null);
      useAuthStore.getState().setAvailablePGs(res.data.availablePGs || []);

      router.push("/dashboard");
    } catch (err: any) {
      console.log(err);
      setError(err.response?.data?.error || err.response?.data?.message || "Failed to login. Please check your credentials.");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        background: (theme) =>
          theme.palette.mode === "dark"
            ? "radial-gradient(circle at top, #162032 0%, #0b0f19 100%)"
            : "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        py: 4,
      }}
    >
      <Container maxWidth="xs" sx={{ px: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 3 }}>
          <Box sx={{ mb: 2 }}>
            <Logo size="lg" />
          </Box>
          <Typography variant="body2" sx={{ color: "text.secondary", textAlign: "center" }}>
            {t.signInToManage}
          </Typography>
        </Box>

        <Card sx={{ borderRadius: 3, boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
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
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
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
                type="email"
                autoComplete="email"
                fullWidth
                margin="normal"
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                disabled={isSubmitting}
                sx={{ mb: 2 }}
              />

              <TextField
                {...register("password")}
                label={t.password}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                fullWidth
                margin="normal"
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                disabled={isSubmitting}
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
                disabled={isSubmitting}
                sx={{ py: 1.5, mb: 2 }}
              >
                {isSubmitting ? <CircularProgress size={24} color="inherit" /> : t.signIn}
              </Button>
            </form>

            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}>
              <Link href="#" variant="body2" color="primary" sx={{ fontWeight: 500, textDecoration: "none" }}>
                {t.forgotPassword}
              </Link>

            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
