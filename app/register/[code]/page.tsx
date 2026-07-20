"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Checkbox,
  FormControlLabel,
  IconButton,
} from "@mui/material";
import {
  AppRegistration as SignupIcon,
  Home as HomeIcon,
  PhotoCamera as CameraIcon,
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Brush as BrushIcon,
  Replay as ClearIcon,
} from "@mui/icons-material";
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
  roomId: z.string().optional(),
  roomNumber: z.string().optional(),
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
  const [formError, setFormError] = useState<string | null>(null);

  // Target Room State from URL search query params
  const [targetRoomId, setTargetRoomId] = useState<string | null>(null);
  const [targetRoomNumber, setTargetRoomNumber] = useState<string | null>(null);

  // Document Uploads
  const [photo, setPhoto] = useState<string | null>(null);
  const [aadhaarFront, setAadhaarFront] = useState<string | null>(null);
  const [aadhaarBack, setAadhaarBack] = useState<string | null>(null);

  // Digital Signature Panel
  const [signature, setSignature] = useState<string | null>(null);
  const [signatureSaved, setSignatureSaved] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [canvasEmpty, setCanvasEmpty] = useState(true);

  // Webcam Capture
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const {
    register,
    handleSubmit,
    watch,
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

  const tenantName = watch("name");

  // Verify registration link validity on mount and extract query params
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    setTargetRoomId(searchParams.get("roomId"));
    setTargetRoomNumber(searchParams.get("roomNumber"));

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

  // Clean up webcam stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  // Webcam Action Handlers
  const startCamera = async () => {
    setFormError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      console.error("Camera access error:", err);
      setFormError("Could not access camera. Please upload an image file instead.");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (video) {
      const captureCanvas = document.createElement("canvas");
      captureCanvas.width = video.videoWidth || 640;
      captureCanvas.height = video.videoHeight || 480;
      const ctx = captureCanvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);
        const dataUrl = captureCanvas.toDataURL("image/jpeg", 0.85);
        setPhoto(dataUrl);
        setFormError(null);
      }
    }
    stopCamera();
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  // Canvas drawing coordinate calculations
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ("touches" in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height || 200;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    }
  };

  useEffect(() => {
    // Setup drawing canvas on mount or state change
    setTimeout(initCanvas, 100);
  }, []);

  const handleStartDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setCanvasEmpty(false);
    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const handleDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const handleStopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    setCanvasEmpty(true);
    setSignature(null);
    setSignatureSaved(false);
  };

  const handleSaveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || canvasEmpty) {
      setFormError("Please draw your signature before saving.");
      return;
    }
    const dataUrl = canvas.toDataURL("image/png");
    setSignature(dataUrl);
    setSignatureSaved(true);
    setFormError(null);
  };

  // Convert uploaded files to base64 data URLs
  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      try {
        const file = files[0];
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          setter(reader.result as string);
          setFormError(null);
        };
      } catch (err) {
        console.error("File upload error:", err);
      }
    }
  };

  const onSubmit = async (data: TenantFormValues) => {
    if (!photo) {
      setFormError("Please upload or capture a profile photo.");
      return;
    }
    if (!signature) {
      setFormError("Please draw and save your digital signature.");
      return;
    }
    if (!consentChecked) {
      setFormError("Please confirm the legal signature consent checkbox.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setFormError(null);
    try {
      const finalDocs = {
        aadhaarFront: aadhaarFront || `https://res.cloudinary.com/mock/aadhaar_front_${code}.jpg`,
        aadhaarBack: aadhaarBack || `https://res.cloudinary.com/mock/aadhaar_back_${code}.jpg`,
        photo,
        signature,
      };

      await axios.post(`/api/public/registration/${code}`, {
        ...data,
        documents: finalDocs,
        roomId: targetRoomId || undefined,
        roomNumber: targetRoomNumber || undefined,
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

        {targetRoomNumber && (
          <Alert severity="info" sx={{ mb: 4, borderRadius: 3, fontWeight: 600 }}>
            You are registering specifically for <strong>Room {targetRoomNumber}</strong>
          </Alert>
        )}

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
                  <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
                    Please upload or capture your profile photo and upload identity proof documents.
                  </Typography>
                  <Divider sx={{ mt: 0.5, mb: 3 }} />
                </Grid>

                {/* Profile Photo Capture & Upload */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper variant="outlined" sx={{ p: 3, textAlign: "center", borderRadius: 3, borderStyle: "dashed", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                      Passport Size Photo *
                    </Typography>
                    
                    {cameraActive ? (
                      <Box sx={{ width: "100%", maxWidth: 320, position: "relative", mb: 2 }}>
                        <video ref={videoRef} style={{ width: "100%", borderRadius: 12, transform: "scaleX(-1)" }} playsInline muted />
                        <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mt: 1.5 }}>
                          <Button variant="contained" color="success" size="small" startIcon={<CheckCircleIcon />} onClick={capturePhoto}>
                            Capture
                          </Button>
                          <Button variant="outlined" color="error" size="small" onClick={stopCamera}>
                            Cancel
                          </Button>
                        </Box>
                      </Box>
                    ) : (
                      <Box sx={{ mb: 2 }}>
                        {photo ? (
                          <Box sx={{ position: "relative", width: 120, height: 120, mx: "auto" }}>
                            <img src={photo} alt="Profile preview" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", border: "3px solid #3b82f6" }} />
                            <IconButton 
                              size="small" 
                              color="error" 
                              onClick={() => setPhoto(null)}
                              sx={{ position: "absolute", top: 0, right: 0, bgcolor: "white", boxShadow: 1, '&:hover': { bgcolor: "#fee2e2" } }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        ) : (
                          <Box sx={{ width: 100, height: 100, borderRadius: "50%", bgcolor: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto" }}>
                            <CameraIcon sx={{ fontSize: 40, color: "text.secondary" }} />
                          </Box>
                        )}
                        
                        {!photo && (
                          <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mt: 2 }}>
                            <Button variant="contained" color="primary" size="small" startIcon={<CameraIcon />} onClick={startCamera}>
                              Take Selfie
                            </Button>
                            <Button variant="outlined" component="label" size="small" startIcon={<UploadIcon />}>
                              Upload File
                              <input type="file" accept="image/*" hidden onChange={(e) => handleFileChange(e, setPhoto)} />
                            </Button>
                          </Box>
                        )}
                      </Box>
                    )}
                    <Typography variant="caption" color="text.secondary">
                      JPG, JPEG or PNG format. Max 5MB.
                    </Typography>
                  </Paper>
                </Grid>

                {/* Identity Documents Uploads */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, height: "100%", display: "flex", flexDirection: "column", gap: 2.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, textAlign: "center" }}>
                      Identity Proof (Aadhaar Front & Back)
                    </Typography>
                    
                    {/* Aadhaar Front */}
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", p: 1.5, border: "1px solid #e2e8f0", borderRadius: 2, bgcolor: aadhaarFront ? "#f0fdf4" : "transparent" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {aadhaarFront ? <CheckCircleIcon color="success" /> : <UploadIcon color="action" />}
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {aadhaarFront ? "Aadhaar Front Uploaded" : "Aadhaar Front (Optional)"}
                        </Typography>
                      </Box>
                      <Button variant="text" component="label" size="small">
                        {aadhaarFront ? "Change" : "Upload"}
                        <input type="file" accept="image/*" hidden onChange={(e) => handleFileChange(e, setAadhaarFront)} />
                      </Button>
                    </Box>

                    {/* Aadhaar Back */}
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", p: 1.5, border: "1px solid #e2e8f0", borderRadius: 2, bgcolor: aadhaarBack ? "#f0fdf4" : "transparent" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {aadhaarBack ? <CheckCircleIcon color="success" /> : <UploadIcon color="action" />}
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {aadhaarBack ? "Aadhaar Back Uploaded" : "Aadhaar Back (Optional)"}
                        </Typography>
                      </Box>
                      <Button variant="text" component="label" size="small">
                        {aadhaarBack ? "Change" : "Upload"}
                        <input type="file" accept="image/*" hidden onChange={(e) => handleFileChange(e, setAadhaarBack)} />
                      </Button>
                    </Box>
                  </Paper>
                </Grid>

                {/* E-Signature Box */}
                <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
                  <Card sx={{ border: "1px solid #e2e8f0", borderRadius: 3, boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}>
                    <CardContent sx={{ p: 4 }}>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                          Digital Signature & Agreement
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Please sign below using your mouse, touchpad, or touchscreen to confirm details.
                        </Typography>
                      </Box>

                      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: "#f8fafc", borderRadius: 2, borderLeft: "4px solid #3b82f6" }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary", mb: 0.5 }}>
                          Tenant Declaration & Consent:
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                          I confirm that the above registration details are accurate. I acknowledge that RentPGMS and the property management may run background verification checks as required.
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 600, mt: 1, display: "block" }}>
                          Applicant Name: {tenantName || "(Please fill name above first)"}
                        </Typography>
                      </Paper>

                      {/* Canvas Container */}
                      <Box sx={{ position: "relative", border: "2.5px dashed #cbd5e1", borderRadius: 3, overflow: "hidden", bgcolor: "#fafafa", height: 200, display: "flex", flexDirection: "column" }}>
                        {canvasEmpty && (
                          <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex", flexFlow: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none", opacity: 0.4 }}>
                            <BrushIcon sx={{ fontSize: 32, mb: 1 }} />
                            <Typography variant="body2">Sign here using mouse or touch</Typography>
                          </Box>
                        )}
                        <canvas
                          ref={canvasRef}
                          style={{ width: "100%", height: "100%", cursor: "crosshair" }}
                          onMouseDown={handleStartDrawing}
                          onMouseMove={handleDrawing}
                          onMouseUp={handleStopDrawing}
                          onMouseLeave={handleStopDrawing}
                          onTouchStart={handleStartDrawing}
                          onTouchMove={handleDrawing}
                          onTouchEnd={handleStopDrawing}
                        />
                      </Box>

                      {/* Under signature details */}
                      <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", mt: 2, gap: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          Date: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </Typography>
                        {signatureSaved && (
                          <Typography variant="caption" sx={{ color: "success.main", fontWeight: 700, display: "flex", alignItems: "center", gap: 0.5 }}>
                            <CheckCircleIcon fontSize="inherit" /> Signature saved successfully!
                          </Typography>
                        )}
                      </Box>

                      {/* Consent & Actions */}
                      <Box sx={{ mt: 3 }}>
                        <FormControlLabel
                          control={
                            <Checkbox 
                              checked={consentChecked} 
                              onChange={(e) => setConsentChecked(e.target.checked)} 
                              color="primary"
                            />
                          }
                          label={
                            <Typography variant="body2">
                              I confirm this electronic signature is legally mine.
                            </Typography>
                          }
                          sx={{ mb: 2 }}
                        />

                        <Box sx={{ display: "flex", gap: 2 }}>
                          <Button variant="outlined" color="inherit" startIcon={<ClearIcon />} onClick={handleClearSignature} sx={{ flex: 1 }}>
                            Clear
                          </Button>
                          <Button variant="contained" color="secondary" startIcon={<CheckCircleIcon />} onClick={handleSaveSignature} sx={{ flex: 1 }}>
                            Save Signature
                          </Button>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                {formError && (
                  <Grid size={{ xs: 12 }}>
                    <Alert severity="error" sx={{ borderRadius: 2 }}>
                      {formError}
                    </Alert>
                  </Grid>
                )}

                <Grid size={{ xs: 12 }} sx={{ mt: 3 }}>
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
