import React from "react";
import { Paper, Box, Typography, Button, Divider, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Chip, IconButton } from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";

interface PropertyDirectoryProps {
  pgsList: any[];
  onCreateClick: () => void;
  onEditClick: (pg: any) => void;
  onDeleteClick: (pg: any) => void;
}

export default function PropertyDirectory({ pgsList, onCreateClick, onEditClick, onDeleteClick }: PropertyDirectoryProps) {
  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, width: "100%", overflow: "hidden" }}>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" }, gap: 2, mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Master Property Directory
        </Typography>
        <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={onCreateClick} sx={{ borderRadius: 2 }}>
          Create PG Account
        </Button>
      </Box>
      <Divider sx={{ mb: 3 }} />
      <TableContainer sx={{ overflowX: "auto" }}>
        <Table sx={{ minWidth: 800 }} aria-label="properties table">
          <TableHead>
            <TableRow>
              <TableCell>Property Name</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Owner Details</TableCell>
              <TableCell align="center">Rooms Count</TableCell>
              <TableCell align="center">Beds Occupancy</TableCell>
              <TableCell align="center">Active Tenants</TableCell>
              <TableCell align="center">Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pgsList.length > 0 ? (
              pgsList.map((pg: any) => {
                const occRate = pg.bedsCount > 0 ? Math.round((pg.occupiedBedsCount / pg.bedsCount) * 100) : 0;
                return (
                  <TableRow key={pg.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{pg.name}</TableCell>
                    <TableCell sx={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {pg.address}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{pg.ownerName}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>{pg.ownerEmail}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>{pg.ownerPhone}</Typography>
                    </TableCell>
                    <TableCell align="center">{pg.roomsCount}</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {pg.occupiedBedsCount} / {pg.bedsCount}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">{occRate}% Occupied</Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={`${pg.activeTenantsCount} Tenants`} size="small" color="primary" variant="outlined" />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={pg.bedsCount > 0 ? "OPERATIONAL" : "PENDING SETUP"} color={pg.bedsCount > 0 ? "success" : "warning"} size="small" />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
                        <Button variant="outlined" size="small" onClick={() => onEditClick(pg)} sx={{ borderRadius: 1.5 }}>
                          Manage
                        </Button>
                        <IconButton color="error" size="small" onClick={() => onDeleteClick(pg)} sx={{ border: "1px solid", borderColor: "error.light", borderRadius: 1.5 }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                  No properties registered in the platform yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}