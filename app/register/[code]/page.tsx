"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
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
  Grid,
  Divider,
  Paper,
} from "@mui/material";
import { AppRegistration as SignupIcon, Home as HomeIcon } from "@mui/icons-material";
import axios from "axios";

const tenantFormSchema = z.object({
  name: z.string().min(2, "Full Name is required"),
  email: z.string().email("Invalid email format"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  fatherName: z.string().min(2, "Father Name is required"),
  dob: z.string().min(1, "Date of Birth is required"),
  gender: z.string().min(1, "Gender selection is required"),
  address: z.string().min(5, "Full Address is required"),
  emergencyContact: z.string().min(10, "Emergency contact must be 10 digits"),
  occupation: z.string().optional(),
  company: z.string().optional(),
  bloodGroup: z.string().optional(),
  vehicleNum: z.string().optional(),
  aadhaarNum: z.string().min(12, "Aadhaar must be 12 digits"),
  panNum: z.string().optional(),
  passportNum: z.string().optional(),
});

type TenantFormValues = z.infer<typeof tenantFormSchema>;

export default function PublicTenantRegistrationPage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;

  const [loading, setLoading] = useState(true);
  const [pgInfo, setPgInfo] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TenantFormValues>({
    resolver: zodResolver(tenantFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      fatherName: "",
      dob: "",
      gender: "Male",
      address: "",
      emergencyContact: "",
      occupation: "",
      company: "",
      bloodGroup: "",
      vehicleNum: "",
      aadhaarNum: "",
      panNum: "",
      passportNum: "",
    },
  });

  // Verify registration link validity on mount
  useEffect(() => {
    const checkLink = async () => {
      try {
        const res = await axios.get(`/api/public/registration/${code}`);
        setPgInfo(res.data.pg);
      } catch (err: any) {
        console.error(err);
        setError(err.response?.data?.error || "This registration link is invalid or has expired.");
      } finally {
        setLoading(false);
      }
    };
    checkLink();
  }, [code]);

  const onSubmit = async (data: TenantFormValues) => {
    setSubmitting(true);
    setError(null);
    try {
      // Mock Cloudinary file paths for documentation
      const mockDocs = {
        aadhaarFront: `https://res.cloudinary.com/mock/aadhaar_front_${code}.jpg`,
        aadhaarBack: `https://res.cloudinary.com/mock/aadhaar_back_${code}.jpg`,
        photo: `https://res.cloudinary.com/mock/photo_${code}.jpg`,
      };

      await axios.post(`/api/public/registration/${code}`, {
        ...data,
        documents: mockDocs,
      });

      setSuccess("Your registration form has been submitted successfully! The owner will verify and allocate your room shortly.");
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to submit form. Please check details and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
        <CircularProgress size={50} />
      </Box>
    );
  }

  if (error && !success) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafc",
          p: 3,
        }}
      >
        <Container maxWidth="sm">
          <Alert severity="error" variant="filled" sx={{ borderRadius: 3, boxShadow: 3 }}>
            {error}
          </Alert>
        </Container>
      </Box>
    );
  }

  if (success) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafc",
          p: 3,
        }}
      >
        <Container maxWidth="sm">
          <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: "success.main", mb: 2 }}>
              Form Submitted!
            </Typography>
            <Typography variant="body1" sx={{ color: "text.secondary", mb: 3 }}>
              {success}
            </Typography>
            <Button variant="outlined" color="primary" onClick={() => router.push("/login")}>
              Go to Login Page
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bg: "#f8fafc", py: 6 }}>
      <Container maxWidth="md">
        {/* PG Info Welcome Header */}
        <Card sx={{ mb: 4, borderRadius: 3, bgcolor: "primary.main", color: "white" }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
              <HomeIcon />
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Welcome to {pgInfo?.name}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ opacity: 0.85, mb: 2 }}>
              {pgInfo?.address}
            </Typography>
            <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.15)", mb: 2 }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              Landlord Rates Setup: Food Charges: <strong>₹{pgInfo?.foodCharges}</strong> | Security Deposit: <strong>₹{pgInfo?.depositAmount}</strong>
            </Typography>
          </CardContent>
        </Card>

        {/* Form Details */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
              Tenant Registration Form
            </Typography>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "primary.main" }}>
                    Personal Details
                  </Typography>
                  <Divider sx={{ mt: 0.5, mb: 2 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("name")} label="Full Name" fullWidth error={Boolean(errors.name)} helperText={errors.name?.message} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("email")} label="Email Address" fullWidth error={Boolean(errors.email)} helperText={errors.email?.message} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("phone")} label="Mobile Number" fullWidth error={Boolean(errors.phone)} helperText={errors.phone?.message} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("fatherName")} label="Father's / Guardian Name" fullWidth error={Boolean(errors.fatherName)} helperText={errors.fatherName?.message} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                   <TextField {...register("dob")} label="Date of Birth" type="date" fullWidth slotProps={{ inputLabel: { shrink: true } }} error={Boolean(errors.dob)} helperText={errors.dob?.message} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("gender")} label="Gender" fullWidth error={Boolean(errors.gender)} helperText={errors.gender?.message} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField {...register("address")} label="Permanent Address" fullWidth multiline rows={2} error={Boolean(errors.address)} helperText={errors.address?.message} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("emergencyContact")} label="Emergency Contact Number" fullWidth error={Boolean(errors.emergencyContact)} helperText={errors.emergencyContact?.message} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("bloodGroup")} label="Blood Group (Optional)" fullWidth />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "primary.main", mt: 2 }}>
                    Professional Details
                  </Typography>
                  <Divider sx={{ mt: 0.5, mb: 2 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("occupation")} label="Occupation (e.g. Student, IT Professional)" fullWidth />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("company")} label="Company / College Name" fullWidth />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("vehicleNum")} label="Vehicle Number (Optional)" fullWidth />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "primary.main", mt: 2 }}>
                    Identity Verification
                  </Typography>
                  <Divider sx={{ mt: 0.5, mb: 2 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("aadhaarNum")} label="Aadhaar Card Number (12 digits)" fullWidth error={Boolean(errors.aadhaarNum)} helperText={errors.aadhaarNum?.message} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("panNum")} label="PAN Number (Optional)" fullWidth />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField {...register("passportNum")} label="Passport Number (Optional)" fullWidth />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "primary.main", mt: 2 }}>
                    Required Documents Upload
                  </Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mb: 2 }}>
                    * Aadhaar Front, Aadhaar Back, and Passport Photo will be mock-uploaded securely on submission.
                  </Typography>
                  <Divider sx={{ mt: 0.5, mb: 2 }} />
                </Grid>

                <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    fullWidth
                    disabled={submitting}
                    sx={{ py: 1.5 }}
                  >
                    {submitting ? <CircularProgress size={24} color="inherit" /> : "Submit Form & Apply"}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
