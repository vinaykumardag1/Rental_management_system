"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
} from "@mui/material";
import {
  CheckCircleOutlined as CheckIcon,
  HomeWorkOutlined as LandlordIcon,
  PeopleOutlined as TenantIcon,
  QrCodeOutlined as QrIcon,
  OfflineBoltOutlined as AutomationIcon,
} from "@mui/icons-material";

export default function LandingPage() {
  const router = useRouter();

  const plans = [
    {
      title: "Basic Plan",
      price: "₹999",
      period: "/month",
      features: [
        "Up to 2 PG Properties",
        "Up to 50 active residents",
        "Online Tenant Registration Links",
        "Manual Rent Invoice sheets",
        "UPI Scan & Pay QR generation",
      ],
      cta: "Start Free Trial",
      popular: false,
    },
    {
      title: "Premium Plan",
      price: "₹2,499",
      period: "/month",
      features: [
        "Up to 10 PG Properties",
        "Up to 300 active residents",
        "Everything in Basic Plan",
        "Automatic monthly rent generation",
        "Complaints ticket tracking & staff routing",
        "Groceries & Expense outflow charts",
      ],
      cta: "Go Premium",
      popular: true,
    },
    {
      title: "Enterprise Plan",
      price: "₹4,999",
      period: "/month",
      features: [
        "Unlimited PG Properties",
        "Unlimited residents & staff accounts",
        "Everything in Premium Plan",
        "Visitor logs & meal attendance tracking",
        "Custom domain branding",
        "Priority 24/7 technical support",
      ],
      cta: "Contact Sales",
      popular: false,
    },
  ];

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      {/* Navbar Section */}
      <Box sx={{ borderBottom: "1px solid", borderColor: "divider", bgcolor: "background.paper" }}>
        <Container maxWidth="lg" sx={{ py: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "primary.main", letterSpacing: "-0.5px" }}>
            StayHub CRM
          </Typography>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button variant="text" onClick={() => router.push("/login")} sx={{ fontWeight: 600 }}>
              Sign In
            </Button>
            <Button variant="contained" onClick={() => router.push("/register")} sx={{ fontWeight: 600 }}>
              Get Started
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Hero Section */}
      <Box sx={{ py: 10, textAlign: "center", background: "radial-gradient(circle, #f5f3ff 0%, #f8fafc 100%)" }}>
        <Container maxWidth="md">
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, letterSpacing: "-1.5px", lineHeight: 1.2 }}>
            The Enterprise PG & Hostel <span style={{ color: "#6366f1" }}>CRM</span>
          </Typography>
          <Typography variant="h5" color="text.secondary" sx={{ mb: 5, fontWeight: 400, px: { md: 8 } }}>
            Simplify check-ins, auto-generate monthly invoices, track staff attendance, and collect rent payments seamlessly via dynamic UPI Scan & Pay QR codes.
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "center", gap: 3 }}>
            <Button variant="contained" color="primary" size="large" onClick={() => router.push("/register")} sx={{ px: 4, py: 1.5 }}>
              Register Your PG Properties
            </Button>
            <Button variant="outlined" color="primary" size="large" onClick={() => router.push("/login")} sx={{ px: 4, py: 1.5 }}>
              Login to Console
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Features Overview */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, textAlign: "center", mb: 8 }}>
          Built to Scale Your Rental Operations
        </Typography>

        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ textAlign: "center", px: 2 }}>
              <Avatar sx={{ bgcolor: "primary.light", width: 56, height: 56, mx: "auto", mb: 3 }}>
                <LandlordIcon />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                Multi-Tenant Property Setup
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Configure properties, floors, rooms, and individual beds with custom rates for rent, food, and maintenance fees.
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ textAlign: "center", px: 2 }}>
              <Avatar sx={{ bgcolor: "success.light", width: 56, height: 56, mx: "auto", mb: 3 }}>
                <TenantIcon />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                Self-Registration Link
              </Typography>
              <Typography variant="body2" color="text.secondary">
                No more paper application forms. Send a secure URL where tenants upload Aadhaar/PAN details directly for instant approval.
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ textAlign: "center", px: 2 }}>
              <Avatar sx={{ bgcolor: "warning.light", width: 56, height: 56, mx: "auto", mb: 3 }}>
                <QrIcon />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                Dynamic UPI Scan & Pay
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Render instant QR codes formatted with due amounts and transaction descriptions. Residents pay immediately using GPay or PhonePe.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Pricing Section */}
      <Box sx={{ py: 10, bgcolor: "background.paper", borderTop: "1px solid", borderColor: "divider" }}>
        <Container maxWidth="lg">
          <Typography variant="h4" sx={{ fontWeight: 800, textAlign: "center", mb: 2 }}>
            SaaS Subscription Pricing Plans
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ textAlign: "center", mb: 8 }}>
            Simple, predictable pricing starting with a 30-day free trial trial for landlords.
          </Typography>

          <Grid container spacing={4} sx={{ alignItems: "stretch" }}>
            {plans.map((plan) => (
              <Grid size={{ xs: 12, md: 4 }} key={plan.title}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    position: "relative",
                    borderRadius: 4,
                    border: plan.popular ? "2px solid #6366f1" : "1px solid #f1f5f9",
                    boxShadow: plan.popular ? "0 10px 25px -5px rgba(99, 102, 241, 0.15)" : "none",
                  }}
                >
                  {plan.popular && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 16,
                        right: 16,
                        bgcolor: "primary.main",
                        color: "white",
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 2,
                        fontSize: "0.75rem",
                        fontWeight: 700,
                      }}
                    >
                      POPULAR
                    </Box>
                  )}
                  <CardContent sx={{ p: 4, flexGrow: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                      {plan.title}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "baseline", mb: 3 }}>
                      <Typography variant="h3" sx={{ fontWeight: 800 }}>
                        {plan.price}
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ ml: 0.5 }}>
                        {plan.period}
                      </Typography>
                    </Box>
                    <Divider sx={{ mb: 3 }} />
                    <List sx={{ p: 0 }}>
                      {plan.features.map((feat) => (
                        <ListItem key={feat} disableGutters sx={{ py: 0.75 }}>
                          <ListItemIcon sx={{ minWidth: 32, color: "success.main" }}>
                            <CheckIcon fontSize="small" />
                          </ListItemIcon>
                          <ListItemText primary={feat} slotProps={{ primary: { variant: "body2" } }} />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                  <CardActions sx={{ p: 4, pt: 0 }}>
                    <Button
                      fullWidth
                      variant={plan.popular ? "contained" : "outlined"}
                      size="large"
                      onClick={() => router.push("/register")}
                      sx={{ py: 1.25 }}
                    >
                      {plan.cta}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ borderTop: "1px solid", borderColor: "divider", py: 4, bgcolor: "background.default" }}>
        <Container maxWidth="lg" sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} StayHub CRM. All rights reserved.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Enterprise PG & Hostel Management Suite
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
