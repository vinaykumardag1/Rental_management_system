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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Link as MuiLink,
} from "@mui/material";
import {
  Home as HomeIcon,
  PhotoCamera as CameraIcon,
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Visibility as ViewIcon,
  Close as CloseIcon,
  Autorenew as ReplaceIcon,
} from "@mui/icons-material";
import axios from "axios";

// Unified form schema using Zod
const tenantFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Full Name must be at least 3 characters")
    .max(100, "Full Name must be at most 100 characters")
    .regex(/^[A-Za-z\s]+$/, "Full Name can only contain alphabets and spaces"),
  email: z
    .string()
    .trim()
    .email("Invalid email format"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Mobile number must be exactly 10 digits starting with 6, 7, 8, or 9"),
  emergencyContact: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Emergency contact must be exactly 10 digits starting with 6, 7, 8, or 9"),
  fatherName: z
    .string()
    .trim()
    .min(3, "Father/Guardian Name must be at least 3 characters")
    .regex(/^[A-Za-z\s]+$/, "Father/Guardian Name can only contain alphabets and spaces"),
  dob: z
    .string()
    .min(1, "Date of Birth is required")
    .superRefine((val, ctx) => {
      const birthDate = new Date(val);
      const today = new Date();
      if (isNaN(birthDate.getTime())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Invalid date format",
        });
        return;
      }
      if (birthDate > today) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Date of Birth cannot be a future date",
        });
        return;
      }
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (age < 18) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Tenant must be at least 18 years old",
        });
      }
    }),
  gender: z.enum(["Male", "Female", "Other"], {
    message: "Gender selection is required",
  }),
  address: z
    .string()
    .trim()
    .min(10, "Address must be at least 10 characters")
    .max(300, "Address must be at most 300 characters"),
  aadhaarNum: z
    .string()
    .trim()
    .regex(/^\d{12}$/, "Aadhaar must be exactly 12 digits"),
  panNum: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((val) => !val || /^[A-Z]{5}\d{4}[A-Z]{1}$/.test(val), "Invalid PAN number format (e.g. ABCDE1234F)"),
  bloodGroup: z
    .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], {
      message: "Invalid blood group",
    })
    .or(z.literal("")),
  occupation: z.string().optional(),
  company: z.string().optional(),
  vehicleNum: z.string().optional(),
  passportNum: z.string().optional(),
  roomId: z.string().optional(),
  roomNumber: z.string().optional(),
  consentAccepted: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms and conditions to proceed.",
  }),
}).superRefine((data, ctx) => {
  if (data.phone && data.emergencyContact && data.phone === data.emergencyContact) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Emergency contact number must be different from your mobile number.",
      path: ["emergencyContact"],
    });
  }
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

  // Success flow data
  const [submittedName, setSubmittedName] = useState<string>("");
  const [registrationId, setRegistrationId] = useState<string | null>(null);

  // Target Room State from URL search query params
  const [targetRoomId, setTargetRoomId] = useState<string | null>(null);
  const [targetRoomNumber, setTargetRoomNumber] = useState<string | null>(null);

  // Document Uploads States
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoFilename, setPhotoFilename] = useState<string>("");
  const [photoProgress, setPhotoProgress] = useState<number | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [aadhaarFront, setAadhaarFront] = useState<string | null>(null);
  const [aadhaarFrontFilename, setAadhaarFrontFilename] = useState<string>("");
  const [aadhaarFrontProgress, setAadhaarFrontProgress] = useState<number | null>(null);

  const [aadhaarBack, setAadhaarBack] = useState<string | null>(null);
  const [aadhaarBackFilename, setAadhaarBackFilename] = useState<string>("");
  const [aadhaarBackProgress, setAadhaarBackProgress] = useState<number | null>(null);

  // Document View Dialog State
  const [viewImageSrc, setViewImageSrc] = useState<string | null>(null);

  // Webcam Capture States
  const [activeCameraTarget, setActiveCameraTarget] = useState<"profile" | "aadhaarFront" | "aadhaarBack" | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [cameraPermissionError, setCameraPermissionError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [existingTenant, setExistingTenant] = useState<{
    name: string;
    email?: string;
    phone?: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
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
      consentAccepted: false,
    },
  });

  const tenantName = watch("name");

  const checkExistingTenant = async (emailVal?: string, phoneVal?: string) => {
    const emailToCheck = emailVal !== undefined ? emailVal.trim() : watch("email")?.trim();
    const phoneToCheck = phoneVal !== undefined ? phoneVal.trim() : watch("phone")?.trim();

    if (!emailToCheck && !phoneToCheck) return;

    try {
      const queryParams = new URLSearchParams();
      if (emailToCheck) queryParams.append("email", emailToCheck);
      if (phoneToCheck) queryParams.append("phone", phoneToCheck);

      const res = await axios.get(`/api/public/registration/${code}/check?${queryParams.toString()}`);
      if (res.data.exists) {
        setExistingTenant({
          name: res.data.name,
          email: res.data.email,
          phone: res.data.phone,
        });
        setValue("name", res.data.name);
      } else {
        setExistingTenant(null);
      }
    } catch (err) {
      console.error("Error checking existing tenant:", err);
    }
  };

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

  // Image Helper Validations
  const validateProfilePhoto = (file: File): Promise<string | null> => {
    return new Promise((resolve) => {
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
      if (!allowedTypes.includes(file.type)) {
        resolve("Profile photo must be a JPG, JPEG, or PNG image.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        resolve("Profile photo size must be less than 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          if (img.width < 300 || img.height < 300) {
            resolve(`Profile photo resolution must be at least 300x300 pixels (uploaded: ${img.width}x${img.height}px).`);
          } else {
            resolve(null);
          }
        };
        img.onerror = () => {
          resolve("Invalid image file structure.");
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const validateCapturedPhoto = (dataUrl: string): Promise<string | null> => {
    return new Promise((resolve) => {
      const padding = dataUrl.endsWith("==") ? 2 : dataUrl.endsWith("=") ? 1 : 0;
      const sizeInBytes = (dataUrl.length * 3) / 4 - padding;
      if (sizeInBytes > 5 * 1024 * 1024) {
        resolve("Captured photo size exceeds 5MB.");
        return;
      }
      const img = new Image();
      img.onload = () => {
        if (img.width < 300 || img.height < 300) {
          resolve(`Captured photo resolution must be at least 300x300 pixels (captured: ${img.width}x${img.height}px).`);
        } else {
          resolve(null);
        }
      };
      img.onerror = () => {
        resolve("Invalid captured image structure.");
      };
      img.src = dataUrl;
    });
  };

  const validateAadhaarFile = (file: File): string | null => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      return "Aadhaar proof must be a JPG, JPEG, or PNG image.";
    }
    if (file.size > 5 * 1024 * 1024) {
      return "Aadhaar proof size must be less than 5MB.";
    }
    return null;
  };

  // Reusable simulated upload progress helper
  const simulateUpload = (
    file: File,
    onProgress: (progress: number) => void,
    onSuccess: (dataUrl: string) => void,
    onError: (err: string) => void
  ) => {
    let progress = 0;
    onProgress(0);
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 20) + 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        const reader = new FileReader();
        reader.onload = () => {
          onSuccess(reader.result as string);
          onProgress(100);
        };
        reader.onerror = () => {
          onError("Failed to read file.");
          onProgress(0);
        };
        reader.readAsDataURL(file);
      } else {
        onProgress(progress);
      }
    }, 100);
  };

  const simulateBase64Upload = (
    base64Data: string,
    onProgress: (progress: number) => void,
    onSuccess: (dataUrl: string) => void
  ) => {
    let progress = 0;
    onProgress(0);
    const interval = setInterval(() => {
      progress += 25;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        onSuccess(base64Data);
        onProgress(100);
      } else {
        onProgress(progress);
      }
    }, 50);
  };

  // Webcam Handlers
  const startCamera = async (target: "profile" | "aadhaarFront" | "aadhaarBack") => {
    setFormError(null);
    setCameraPermissionError(null);
    setCapturedPhoto(null);
    setActiveCameraTarget(target);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: target === "profile" ? "user" : "environment", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch((err) => {
          console.error("Video playback failed", err);
        });
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraPermissionError("Unable to access camera. Please allow camera access or upload an image instead.");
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
        setCapturedPhoto(dataUrl);
        setFormError(null);
      }
    }
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    setTimeout(() => {
      if (videoRef.current && stream) {
        videoRef.current.play().catch((err) => console.error("Play failed on retake:", err));
      }
    }, 50);
  };

  const useCapturedPhoto = async () => {
    if (capturedPhoto && activeCameraTarget) {
      const errorMsg = await validateCapturedPhoto(capturedPhoto);
      if (errorMsg) {
        setFormError(errorMsg);
        if (activeCameraTarget === "profile") setPhotoError(errorMsg);
        return;
      }

      if (activeCameraTarget === "profile") {
        setPhotoFilename("captured_selfie.jpg");
        simulateBase64Upload(
          capturedPhoto,
          (progress) => setPhotoProgress(progress),
          (dataUrl) => {
            setPhoto(dataUrl);
            setPhotoError(null);
          }
        );
      } else if (activeCameraTarget === "aadhaarFront") {
        setAadhaarFrontFilename("captured_aadhaar_front.jpg");
        simulateBase64Upload(
          capturedPhoto,
          (progress) => setAadhaarFrontProgress(progress),
          (dataUrl) => {
            setAadhaarFront(dataUrl);
          }
        );
      } else if (activeCameraTarget === "aadhaarBack") {
        setAadhaarBackFilename("captured_aadhaar_back.jpg");
        simulateBase64Upload(
          capturedPhoto,
          (progress) => setAadhaarBackProgress(progress),
          (dataUrl) => {
            setAadhaarBack(dataUrl);
          }
        );
      }
      stopCamera();
      setCapturedPhoto(null);
      setActiveCameraTarget(null);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setActiveCameraTarget(null);
  };

  const cancelCamera = () => {
    stopCamera();
    setCapturedPhoto(null);
    setActiveCameraTarget(null);
  };

  // Upload Handlers
  const handleProfilePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setFormError(null);
      setPhotoError(null);

      const errorMsg = await validateProfilePhoto(file);
      if (errorMsg) {
        setFormError(errorMsg);
        setPhotoError(errorMsg);
        return;
      }

      setPhotoFilename(file.name);
      simulateUpload(
        file,
        (progress) => setPhotoProgress(progress),
        (dataUrl) => {
          setPhoto(dataUrl);
          setPhotoError(null);
        },
        (err) => {
          setFormError(err);
          setPhotoError(err);
        }
      );
    }
  };

  const handleAadhaarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    side: "front" | "back"
  ) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setFormError(null);

      const errorMsg = validateAadhaarFile(file);
      if (errorMsg) {
        setFormError(errorMsg);
        return;
      }

      const setProgress = side === "front" ? setAadhaarFrontProgress : setAadhaarBackProgress;
      const setFilename = side === "front" ? setAadhaarFrontFilename : setAadhaarBackFilename;
      const setDoc = side === "front" ? setAadhaarFront : setAadhaarBack;

      setFilename(file.name);
      simulateUpload(
        file,
        (progress) => setProgress(progress),
        (dataUrl) => {
          setDoc(dataUrl);
          setFormError(null);
        },
        (err) => {
          setFormError(err);
        }
      );
    }
  };

  const deletePhoto = () => {
    setPhoto(null);
    setPhotoFilename("");
    setPhotoProgress(null);
    setPhotoError(null);
  };

  const deleteAadhaarFront = () => {
    setAadhaarFront(null);
    setAadhaarFrontFilename("");
    setAadhaarFrontProgress(null);
  };

  const deleteAadhaarBack = () => {
    setAadhaarBack(null);
    setAadhaarBackFilename("");
    setAadhaarBackProgress(null);
  };

  // Real-time Input Formatters
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
  };

  const handleEmergencyContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
  };

  const handleAadhaarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 12);
  };

  const handlePanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.toUpperCase();
  };

  // Auto-scroll and focus error field UX
  const onError = (formErrors: any) => {
    const errorKeys = Object.keys(formErrors);
    if (errorKeys.length > 0) {
      const firstErrorKey = errorKeys[0];
      const element = document.getElementById(firstErrorKey) || document.getElementsByName(firstErrorKey)[0];
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => {
          element.focus();
        }, 350);
      }
    } else if (!photo) {
      const photoSection = document.getElementById("profile-photo-section");
      if (photoSection) {
        photoSection.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  const onSubmit = async (data: any) => {
    if (!photo) {
      setPhotoError("Please upload or capture a profile photo.");
      setFormError("Please upload or capture your profile photo to submit the form.");
      const photoSection = document.getElementById("profile-photo-section");
      if (photoSection) {
        photoSection.scrollIntoView({ behavior: "smooth", block: "center" });
      }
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
      };

      const res = await axios.post(`/api/public/registration/${code}`, {
        ...data,
        documents: finalDocs,
        roomId: targetRoomId || undefined,
        roomNumber: targetRoomNumber || undefined,
        consentAccepted: true,
      });

      setSubmittedName(data.name);
      setRegistrationId(res.data.registrationId || null);
      setSuccess(
        "Your registration form has been submitted successfully! The owner will verify and allocate your room shortly."
      );
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to submit form. Please check details and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderCameraView = (target: "profile" | "aadhaarFront" | "aadhaarBack") => {
    if (activeCameraTarget !== target) return null;

    const isMirrored = target === "profile";
    const transformStyle = isMirrored ? "scaleX(-1)" : "none";

    return (
      <Box sx={{ width: "100%", maxWidth: 320, position: "relative", mb: 2, mx: "auto" }}>
        {cameraPermissionError ? (
          <Box sx={{ mb: 2 }}>
            <Alert severity="error" sx={{ mb: 1.5, borderRadius: 2, textAlign: "left" }}>
              {cameraPermissionError}
            </Alert>
            <Button variant="outlined" color="error" size="small" onClick={cancelCamera}>
              Close Camera
            </Button>
          </Box>
        ) : (
          <Box sx={{ width: "100%", position: "relative" }}>
            {/* Live Video View */}
            <video
              ref={videoRef}
              style={{
                width: "100%",
                borderRadius: 12,
                transform: transformStyle,
                display: capturedPhoto ? "none" : "block",
              }}
              playsInline
              muted
            />

            {/* Captured Image View */}
            {capturedPhoto && (
              <img
                src={capturedPhoto}
                alt="Captured preview"
                style={{
                  width: "100%",
                  borderRadius: 12,
                  transform: transformStyle,
                  objectFit: "cover",
                }}
              />
            )}

            {/* Action Buttons depending on state */}
            {!capturedPhoto ? (
              <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mt: 1.5 }}>
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  startIcon={<CameraIcon />}
                  onClick={capturePhoto}
                  disabled={submitting}
                >
                  Capture
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={cancelCamera}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              </Box>
            ) : (
              <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mt: 1.5 }}>
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  startIcon={<CheckCircleIcon />}
                  onClick={useCapturedPhoto}
                  disabled={submitting}
                >
                  Use Photo
                </Button>
                <Button
                  variant="outlined"
                  color="warning"
                  size="small"
                  onClick={retakePhoto}
                  disabled={submitting}
                >
                  Retake
                </Button>
              </Box>
            )}
          </Box>
        )}
      </Box>
    );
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
          bgcolor: "background.default",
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
          background: (theme) => theme.palette.mode === "dark" 
            ? "linear-gradient(135deg, #0b0f19 0%, #111827 100%)" 
            : "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
          p: 3,
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={4}
            sx={{
              p: 4,
              textAlign: "center",
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
              <CheckCircleIcon color="success" sx={{ fontSize: 64 }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: "success.main", mb: 1 }}>
              Form Submitted!
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "text.primary", mb: 2 }}>
              Applicant Name: {submittedName}
            </Typography>
            {registrationId && (
              <Box
                sx={{
                  bgcolor: "action.hover",
                  p: 2,
                  borderRadius: 2,
                  mb: 3,
                  border: "1px dashed",
                  borderColor: "divider",
                  display: "inline-block",
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", textTransform: "uppercase", fontWeight: 700, mb: 0.5 }}
                >
                  Registration ID
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, fontFamily: "monospace", color: "primary.main" }}>
                  {registrationId}
                </Typography>
              </Box>
            )}
            <Typography variant="body1" sx={{ color: "text.secondary", mb: 4, px: 2 }}>
              {success}
            </Typography>
            <Button
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              onClick={() => router.push("/login")}
              sx={{ borderRadius: 2, py: 1.5, fontWeight: 600 }}
            >
              Go to Login
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 6 }}>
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
              Landlord Rates Setup: Food Charges: <strong>₹{pgInfo?.foodCharges}</strong> | Security Deposit:{" "}
              <strong>₹{pgInfo?.depositAmount}</strong>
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

            <form onSubmit={handleSubmit(onSubmit, onError)}>
              {existingTenant && (
                <Alert severity="warning" sx={{ mb: 3, borderRadius: 2, fontWeight: 600 }}>
                  This mobile number or email is already registered in this PG as "{existingTenant.name}".
                </Alert>
              )}
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "primary.main" }}>
                    Personal Details
                  </Typography>
                  <Divider sx={{ mt: 0.5, mb: 2 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("name")}
                    id="name"
                    label="Full Name *"
                    fullWidth
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("email", {
                      onBlur: (e) => checkExistingTenant(e.target.value, undefined),
                    })}
                    id="email"
                    label="Email Address *"
                    fullWidth
                    error={Boolean(errors.email)}
                    helperText={errors.email?.message}
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("phone", {
                      onChange: handlePhoneChange,
                      onBlur: (e) => checkExistingTenant(undefined, e.target.value),
                    })}
                    id="phone"
                    label="Mobile Number *"
                    fullWidth
                    error={Boolean(errors.phone)}
                    helperText={errors.phone?.message}
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("fatherName")}
                    id="fatherName"
                    label="Father's / Guardian Name *"
                    fullWidth
                    error={Boolean(errors.fatherName)}
                    helperText={errors.fatherName?.message}
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("dob")}
                    id="dob"
                    label="Date of Birth *"
                    type="date"
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                    error={Boolean(errors.dob)}
                    helperText={errors.dob?.message}
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth error={Boolean(errors.gender)} disabled={submitting}>
                    <InputLabel id="gender-label">Gender *</InputLabel>
                    <Select
                      labelId="gender-label"
                      id="gender"
                      label="Gender *"
                      defaultValue="Male"
                      {...register("gender")}
                    >
                      <MenuItem value="Male">Male</MenuItem>
                      <MenuItem value="Female">Female</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                    {errors.gender && <FormHelperText>{errors.gender.message}</FormHelperText>}
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    {...register("address")}
                    id="address"
                    label="Permanent Address *"
                    fullWidth
                    multiline
                    rows={2}
                    error={Boolean(errors.address)}
                    helperText={errors.address?.message}
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("emergencyContact", { onChange: handleEmergencyContactChange })}
                    id="emergencyContact"
                    label="Emergency Contact Number *"
                    fullWidth
                    error={Boolean(errors.emergencyContact)}
                    helperText={errors.emergencyContact?.message}
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth error={Boolean(errors.bloodGroup)} disabled={submitting}>
                    <InputLabel id="bloodGroup-label">Blood Group (Optional)</InputLabel>
                    <Select
                      labelId="bloodGroup-label"
                      id="bloodGroup"
                      label="Blood Group (Optional)"
                      defaultValue=""
                      {...register("bloodGroup")}
                    >
                      <MenuItem value="">Select Blood Group</MenuItem>
                      <MenuItem value="A+">A+</MenuItem>
                      <MenuItem value="A-">A-</MenuItem>
                      <MenuItem value="B+">B+</MenuItem>
                      <MenuItem value="B-">B-</MenuItem>
                      <MenuItem value="AB+">AB+</MenuItem>
                      <MenuItem value="AB-">AB-</MenuItem>
                      <MenuItem value="O+">O+</MenuItem>
                      <MenuItem value="O-">O-</MenuItem>
                    </Select>
                    {errors.bloodGroup && <FormHelperText>{errors.bloodGroup.message}</FormHelperText>}
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "primary.main", mt: 2 }}>
                    Professional Details
                  </Typography>
                  <Divider sx={{ mt: 0.5, mb: 2 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("occupation")}
                    id="occupation"
                    label="Occupation (e.g. Student, IT Professional)"
                    fullWidth
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("company")}
                    id="company"
                    label="Company / College Name"
                    fullWidth
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("vehicleNum")}
                    id="vehicleNum"
                    label="Vehicle Number (Optional)"
                    fullWidth
                    disabled={submitting}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "primary.main", mt: 2 }}>
                    Identity Verification
                  </Typography>
                  <Divider sx={{ mt: 0.5, mb: 2 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("aadhaarNum", { onChange: handleAadhaarChange })}
                    id="aadhaarNum"
                    label="Aadhaar Card Number (12 digits) *"
                    fullWidth
                    error={Boolean(errors.aadhaarNum)}
                    helperText={errors.aadhaarNum?.message}
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("panNum", { onChange: handlePanChange })}
                    id="panNum"
                    label="PAN Number (Optional)"
                    fullWidth
                    error={Boolean(errors.panNum)}
                    helperText={errors.panNum?.message}
                    disabled={submitting}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...register("passportNum")}
                    id="passportNum"
                    label="Passport Number (Optional)"
                    fullWidth
                    disabled={submitting}
                  />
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
                <Grid size={{ xs: 12, md: 6 }} id="profile-photo-section">
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 3,
                      textAlign: "center",
                      borderRadius: 3,
                      borderStyle: "dashed",
                      borderColor: photoError ? "error.main" : "divider",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                      Passport Size Photo *
                    </Typography>

                    {activeCameraTarget === "profile" ? (
                      renderCameraView("profile")
                    ) : (
                      <Box sx={{ mb: 2, width: "100%" }}>
                        {photo ? (
                          <Box sx={{ position: "relative", width: 140, height: 140, mx: "auto", mb: 2 }}>
                            <img
                              src={photo}
                              alt="Profile preview"
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                borderRadius: "50%",
                                border: "3px solid",
                                borderColor: "success.main",
                              }}
                            />
                            <IconButton
                              size="small"
                              color="error"
                              onClick={deletePhoto}
                              disabled={submitting}
                              sx={{
                                position: "absolute",
                                top: 0,
                                right: 0,
                                bgcolor: "background.paper",
                                boxShadow: 2,
                                "&:hover": { bgcolor: "action.hover" },
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        ) : (
                          <Box
                            sx={{
                              width: 100,
                              height: 100,
                              borderRadius: "50%",
                              bgcolor: "action.hover",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              mx: "auto",
                              mb: 2,
                            }}
                          >
                            <CameraIcon sx={{ fontSize: 40, color: "text.secondary" }} />
                          </Box>
                        )}

                        {photoProgress !== null && (
                          <Box sx={{ width: "100%", maxWidth: 240, mx: "auto", mb: 2 }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                              <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 160 }}>
                                {photoFilename}
                              </Typography>
                              <Typography variant="caption" sx={{ fontWeight: 600, color: "success.main" }}>
                                {photoProgress}%
                              </Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={photoProgress ?? 0}
                              color={photoProgress === 100 ? "success" : "primary"}
                              sx={{ height: 6, borderRadius: 3 }}
                            />
                          </Box>
                        )}

                        {photo && photoProgress === 100 && (
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5, mb: 2 }}>
                            <CheckCircleIcon color="success" fontSize="small" />
                            <Typography variant="caption" sx={{ fontWeight: 600, color: "success.main" }}>
                              Uploaded Successfully
                            </Typography>
                          </Box>
                        )}

                        <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mt: 2 }}>
                          {photo ? (
                            <>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<ViewIcon />}
                                onClick={() => setViewImageSrc(photo)}
                              >
                                View
                              </Button>
                              <Button
                                variant="outlined"
                                component="label"
                                size="small"
                                startIcon={<ReplaceIcon />}
                                disabled={submitting}
                              >
                                Change
                                <input
                                  type="file"
                                  accept="image/jpeg,image/jpg,image/png"
                                  hidden
                                  onChange={handleProfilePhotoUpload}
                                />
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                startIcon={<CameraIcon />}
                                onClick={() => startCamera("profile")}
                                disabled={submitting}
                              >
                                Take Selfie
                              </Button>
                              <Button
                                variant="outlined"
                                component="label"
                                size="small"
                                startIcon={<UploadIcon />}
                                disabled={submitting}
                              >
                                Upload File
                                <input
                                  type="file"
                                  accept="image/jpeg,image/jpg,image/png"
                                  hidden
                                  onChange={handleProfilePhotoUpload}
                                />
                              </Button>
                            </>
                          )}
                        </Box>
                      </Box>
                    )}
                    {photoError && (
                      <Typography variant="caption" color="error" sx={{ mt: 1, display: "block" }}>
                        {photoError}
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                      JPG, JPEG or PNG format. Min size 300x300px. Max 5MB.
                    </Typography>
                  </Paper>
                </Grid>

                {/* Identity Documents Uploads */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper
                    variant="outlined"
                    sx={{ p: 3, borderRadius: 3, height: "100%", display: "flex", flexDirection: "column", gap: 2.5 }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, textAlign: "center" }}>
                      Identity Proof (Aadhaar Front & Back)
                    </Typography>

                    {/* Aadhaar Front */}
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                      {activeCameraTarget === "aadhaarFront" ? (
                        renderCameraView("aadhaarFront")
                      ) : (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            p: 1.5,
                            border: "1px solid",
                            borderColor: aadhaarFront ? "success.light" : "divider",
                            borderRadius: 2,
                            bgcolor: aadhaarFront 
                              ? (theme) => theme.palette.mode === "dark" ? "rgba(16, 185, 129, 0.15)" : "#f0fdf4" 
                              : "transparent",
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            {aadhaarFront ? <CheckCircleIcon color="success" /> : <UploadIcon color="action" />}
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {aadhaarFront ? "Aadhaar Front Uploaded" : "Aadhaar Front (Optional)"}
                            </Typography>
                          </Box>
                          <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", justifyContent: "flex-end" }}>
                            {aadhaarFront ? (
                              <>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => setViewImageSrc(aadhaarFront)}
                                  title="View Document"
                                >
                                  <ViewIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => startCamera("aadhaarFront")}
                                  title="Retake with Camera"
                                  disabled={submitting}
                                >
                                  <CameraIcon fontSize="small" />
                                </IconButton>
                                <IconButton size="small" color="primary" component="label" disabled={submitting} title="Upload New">
                                  <ReplaceIcon fontSize="small" />
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png"
                                    hidden
                                    onChange={(e) => handleAadhaarUpload(e, "front")}
                                  />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={deleteAadhaarFront}
                                  disabled={submitting}
                                  title="Delete Document"
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </>
                            ) : (
                              <Box sx={{ display: "flex", gap: 1 }}>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  startIcon={<CameraIcon />}
                                  onClick={() => startCamera("aadhaarFront")}
                                  disabled={submitting}
                                >
                                  Camera
                                </Button>
                                <Button variant="outlined" component="label" size="small" disabled={submitting} startIcon={<UploadIcon />}>
                                  Upload
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png"
                                    hidden
                                    onChange={(e) => handleAadhaarUpload(e, "front")}
                                  />
                                </Button>
                              </Box>
                            )}
                          </Box>
                        </Box>
                      )}

                      {aadhaarFrontProgress !== null && (
                        <Box sx={{ px: 1 }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                            <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 200 }}>
                              {aadhaarFrontFilename}
                            </Typography>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: "success.main" }}>
                              {aadhaarFrontProgress}%
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={aadhaarFrontProgress ?? 0}
                            color={aadhaarFrontProgress === 100 ? "success" : "primary"}
                            sx={{ height: 4, borderRadius: 2 }}
                          />
                        </Box>
                      )}
                    </Box>

                    {/* Aadhaar Back */}
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                      {activeCameraTarget === "aadhaarBack" ? (
                        renderCameraView("aadhaarBack")
                      ) : (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            p: 1.5,
                            border: "1px solid",
                            borderColor: aadhaarBack ? "success.light" : "divider",
                            borderRadius: 2,
                            bgcolor: aadhaarBack 
                              ? (theme) => theme.palette.mode === "dark" ? "rgba(16, 185, 129, 0.15)" : "#f0fdf4" 
                              : "transparent",
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            {aadhaarBack ? <CheckCircleIcon color="success" /> : <UploadIcon color="action" />}
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {aadhaarBack ? "Aadhaar Back Uploaded" : "Aadhaar Back (Optional)"}
                            </Typography>
                          </Box>
                          <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", justifyContent: "flex-end" }}>
                            {aadhaarBack ? (
                              <>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => setViewImageSrc(aadhaarBack)}
                                  title="View Document"
                                >
                                  <ViewIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => startCamera("aadhaarBack")}
                                  title="Retake with Camera"
                                  disabled={submitting}
                                >
                                  <CameraIcon fontSize="small" />
                                </IconButton>
                                <IconButton size="small" color="primary" component="label" disabled={submitting} title="Upload New">
                                  <ReplaceIcon fontSize="small" />
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png"
                                    hidden
                                    onChange={(e) => handleAadhaarUpload(e, "back")}
                                  />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={deleteAadhaarBack}
                                  disabled={submitting}
                                  title="Delete Document"
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </>
                            ) : (
                              <Box sx={{ display: "flex", gap: 1 }}>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  startIcon={<CameraIcon />}
                                  onClick={() => startCamera("aadhaarBack")}
                                  disabled={submitting}
                                >
                                  Camera
                                </Button>
                                <Button variant="outlined" component="label" size="small" disabled={submitting} startIcon={<UploadIcon />}>
                                  Upload
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png"
                                    hidden
                                    onChange={(e) => handleAadhaarUpload(e, "back")}
                                  />
                                </Button>
                              </Box>
                            )}
                          </Box>
                        </Box>
                      )}

                      {aadhaarBackProgress !== null && (
                        <Box sx={{ px: 1 }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                            <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 200 }}>
                              {aadhaarBackFilename}
                            </Typography>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: "success.main" }}>
                              {aadhaarBackProgress}%
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={aadhaarBackProgress ?? 0}
                            color={aadhaarBackProgress === 100 ? "success" : "primary"}
                            sx={{ height: 4, borderRadius: 2 }}
                          />
                        </Box>
                      )}
                    </Box>
                  </Paper>
                </Grid>

                {/* Terms and Conditions Consent Box */}
                <Grid size={{ xs: 12 }} sx={{ mt: 2 }} id="consent-section">
                  <Card
                    sx={{
                      border: "1px solid",
                      borderColor: errors.consentAccepted ? "error.main" : "divider",
                      borderRadius: 3,
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                    }}
                  >
                    <CardContent sx={{ p: 4 }}>
                      <Box sx={{ mb: 2.5 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                          Terms & Conditions Agreement
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Please review the terms and conditions set by the property management.
                        </Typography>
                      </Box>

                      <Paper
                        variant="outlined"
                        sx={{
                          p: 2.5,
                          mb: 3,
                          bgcolor: "background.default",
                          borderRadius: 2,
                          borderLeft: "4px solid",
                          borderLeftColor: "primary.main",
                          maxHeight: 200,
                          overflowY: "auto",
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "text.primary", mb: 1 }}>
                          Declaration & Terms of Stay:
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ display: "block", whiteSpace: "pre-line", mb: 2 }}>
                          {pgInfo?.settings?.find((s: any) => s.key === "TERMS_AND_CONDITIONS")?.value ||
                            "1. I confirm that all details provided in this registration form are accurate and complete.\n2. I acknowledge that the property management may run background verification and police checks as required.\n3. I agree to abide by the standard rules and regulations set by the PG accommodation management."}
                        </Typography>
                        <Box sx={{ mt: 1, p: 1.5, bg: "action.hover", borderRadius: 1.5, border: "1px border-slate-200" }}>
                          <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                            🔒 <strong>Data Security & Privacy Protection:</strong> Identity details are sanitized and stored in the encrypted Tenant Identity Vault. We strictly <strong>DO NOT SELL resident data</strong> to any third parties or advertisers. Data is processed solely for mobile check-in, dynamic receipts, and accommodation services.
                          </Typography>
                          <Box sx={{ mt: 1, display: "flex", gap: 2 }}>
                            <MuiLink href="/terms?type=tenant" target="_blank" rel="noopener" variant="caption" underline="hover" sx={{ fontWeight: 600, color: "primary.main" }}>
                              View Tenant Registry Terms →
                            </MuiLink>
                            <MuiLink href="/privacy" target="_blank" rel="noopener" variant="caption" underline="hover" sx={{ fontWeight: 600, color: "primary.main" }}>
                              View Privacy Policy →
                            </MuiLink>
                          </Box>
                        </Box>
                        <Divider sx={{ my: 1.5 }} />
                        <Typography variant="caption" sx={{ fontWeight: 600, display: "block" }}>
                          Applicant Name: {tenantName || "(Please fill name above first)"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                          Date:{" "}
                          {new Date().toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </Typography>
                      </Paper>

                      {/* Consent Checkbox */}
                      <Box>
                        <FormControlLabel
                          control={
                            <Checkbox
                              {...register("consentAccepted")}
                              color="primary"
                              disabled={submitting}
                            />
                          }
                          label={
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              I have read, understood, and agree to the{" "}
                              <MuiLink href="/terms?type=tenant" target="_blank" rel="noopener" sx={{ fontWeight: 600 }}>
                                Tenant Registry Terms & Conditions
                              </MuiLink>{" "}
                              and{" "}
                              <MuiLink href="/privacy" target="_blank" rel="noopener" sx={{ fontWeight: 600 }}>
                                Privacy Policy
                              </MuiLink>
                              . *
                            </Typography>
                          }
                        />
                        {errors.consentAccepted && (
                          <FormHelperText error sx={{ ml: 2 }}>
                            {errors.consentAccepted.message}
                          </FormHelperText>
                        )}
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
                    sx={{ py: 1.5, fontWeight: 700 }}
                  >
                    {submitting ? <CircularProgress size={24} color="inherit" /> : "Submit Form & Apply"}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Container>

      {/* View Document Modal */}
      <Dialog open={Boolean(viewImageSrc)} onClose={() => setViewImageSrc(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography component="span" variant="subtitle1" sx={{ fontWeight: 600 }}>
            Document Preview
          </Typography>
          <IconButton onClick={() => setViewImageSrc(null)} size="small" disabled={submitting}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ textAlign: "center", pb: 3, bgcolor: "background.default" }}>
          {viewImageSrc && (
            <img
              src={viewImageSrc}
              alt="Document preview"
              style={{ maxWidth: "100%", maxHeight: "70vh", objectFit: "contain", borderRadius: 8 }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewImageSrc(null)} color="primary" variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
