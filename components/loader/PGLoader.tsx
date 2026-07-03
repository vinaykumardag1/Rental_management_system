import React from "react";
import {
  Box,
  Typography,
  LinearProgress,
} from "@mui/material";
import {
  Hotel,
  CurrencyRupee,
  Restaurant,
  WaterDrop,
  AcUnit,
  PhotoLibrary,
} from "@mui/icons-material";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

const steps = [
  { icon: Hotel, label: "Rooms" },
  { icon: CurrencyRupee, label: "Rent" },
  { icon: Restaurant, label: "Food" },
  { icon: WaterDrop, label: "Water" },
  { icon: AcUnit, label: "AC" },
  { icon: PhotoLibrary, label: "Images" },
];

const PGLoader: React.FC = () => {
  return (
    <Box
      sx={{
        height: "100vh",
        bgcolor: "#fff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Background Glow */}
      <MotionBox
        sx={{
          position: "absolute",
          width: 500,
          height: 500,
          borderRadius: "50%",
          bgcolor: "#1976d220",
          filter: "blur(100px)",
        }}
        animate={{
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
        }}
      />

      {/* Logo */}
      <motion.div
        animate={{
          scale: [1, 1.05, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 2,
        }}
      >
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            color: "primary.main",
            mb: 6,
          }}
        >
          PG Management
        </Typography>
      </motion.div>

      {/* Animated Icons */}
      <Box
        sx={{
          display: "flex",
          gap: 5,
          mb: 6,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <motion.div
              key={step.label}
              animate={{
                y: [0, -12, 0],
                opacity: [0.4, 1, 0.4],
                scale: [0.9, 1.2, 0.9],
              }}
              transition={{
                duration: 1.3,
                repeat: Infinity,
                delay: index * 0.2,
              }}
            >
              <Box
                sx={{
                  width: 85,
                  height: 85,
                  borderRadius: "50%",
                  bgcolor: "#F5F8FF",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  boxShadow: "0 8px 30px rgba(25,118,210,.15)",
                  mb: 1,
                }}
              >
                <Icon
                  sx={{
                    fontSize: 42,
                    color: "primary.main",
                  }}
                />
              </Box>

              <Typography
                sx={{
                  textAlign: "center",
                  fontWeight: 600,
                  color: "text.secondary",
                }}
              >
                {step.label}
              </Typography>
            </motion.div>
          );
        })}
      </Box>

      {/* Progress */}
      <Box sx={{ width: 350 }}>
        <LinearProgress
          sx={{
            height: 8,
            borderRadius: 10,
          }}
        />
      </Box>

      <motion.div
        animate={{
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
        }}
      >
        <Typography
          sx={{
            mt: 3,
            color: "text.secondary",
            fontWeight: 500,
          }}
        >
          Preparing your PG management workspace...
        </Typography>
      </motion.div>
    </Box>
  );
};

export default PGLoader;