"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { Box, CircularProgress } from "@mui/material";

export default function ProfileRedirectPage() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      const slug = encodeURIComponent(user.name.toLowerCase().replace(/\s+/g, "-"));
      router.replace(`/profile/${slug}`);
    } else {
      router.replace("/login");
    }
  }, [user, router]);

  return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
      <CircularProgress />
    </Box>
  );
}
