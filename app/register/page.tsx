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
  Link,
  Checkbox,
  FormControlLabel,
  FormHelperText,
} from "@mui/material";
import { AppRegistrationOutlined } from "@mui/icons-material";
import axios from "axios";
import { useLanguage, LANGUAGE_OPTIONS } from "@/components/LanguageProvider";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  agreeTerms: z.boolean().refine((val) => val === true, {
    message: "You must accept the Owner Registry Terms & Conditions",
  }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterOwnerPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      agreeTerms: false as unknown as true,
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      await axios.post("/api/auth/register", {
        ...data,
        role: "PG_OWNER",
      });
      setSuccess("Registration successful! Redirecting to login page...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.error || "Registration failed. Please try again."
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
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              bgcolor: "primary.main",
              color: "primary.contrastText",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 1,
            }}
          >
            <AppRegistrationOutlined />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, textAlign: "center" }}>
            {t.ownerSignup}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", textAlign: "center" }}>
            {t.signupSubtitle}
          </Typography>
        </Box>

        <Card sx={{ borderRadius: 3, boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                {success}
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
                {...register("name")}
                label={t.fullName}
                fullWidth
                margin="normal"
                error={Boolean(errors.name)}
                helperText={errors.name?.message}
                disabled={submitting}
                sx={{ mb: 2 }}
              />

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
                {...register("phone")}
                label={t.phoneNumber}
                fullWidth
                margin="normal"
                error={Boolean(errors.phone)}
                helperText={errors.phone?.message}
                disabled={submitting}
                sx={{ mb: 2 }}
              />

              <TextField
                {...register("password")}
                label={t.password}
                type="password"
                fullWidth
                margin="normal"
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                disabled={submitting}
                sx={{ mb: 2 }}
              />

              <Box sx={{ mb: 2 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      {...register("agreeTerms")}
                      color="primary"
                      disabled={submitting}
                    />
                  }
                  label={
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>
                      I agree to the{" "}
                      <Link href="/terms?type=owner" target="_blank" rel="noopener" sx={{ fontWeight: 600 }}>
                        Owner Registry Terms
                      </Link>{" "}
                      &{" "}
                      <Link href="/privacy" target="_blank" rel="noopener" sx={{ fontWeight: 600 }}>
                        Privacy Policy
                      </Link>
                      . Zero data sale guaranteed.
                    </Typography>
                  }
                />
                {errors.agreeTerms && (
                  <FormHelperText error sx={{ ml: 1 }}>
                    {errors.agreeTerms.message}
                  </FormHelperText>
                )}
              </Box>

              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                disabled={submitting}
                sx={{ py: 1.5, mb: 2 }}
              >
                {submitting ? <CircularProgress size={24} color="inherit" /> : t.signUp}
              </Button>
            </form>

            <Box sx={{ display: "flex", justifyContent: "center", mt: 1 }}>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t.alreadyHaveAccount}{" "}
                <Link href="/login" sx={{ fontWeight: 600, textDecoration: "none" }}>
                  {t.signIn}
                </Link>
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
