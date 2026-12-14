"use client";

import React from "react";
import {
  Box,
  Grid,
  FormControlLabel,
  Checkbox,
  Button,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import AuditLogPanel from "@/shared/components/Common/AuditLogPanel";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const SERVICE_NAME = "WORKDAY-CONFIG-SERVICE";

interface WorkdayComponentProps {
  selectedDays: Set<string>;
  loading: boolean;
  error: string;
  confirmOpen: boolean;
  toggleDay: (day: string) => void;
  handleSave: () => void;
  handleCancelClick: () => void;
  handleConfirmYes: () => void;
  handleConfirmNo: () => void;
}

export function WorkdayComponent({
  selectedDays,
  loading,
  error,
  confirmOpen,
  toggleDay,
  handleSave,
  handleCancelClick,
  handleConfirmYes,
  handleConfirmNo,
}: WorkdayComponentProps) {
  return (
    <Box
      sx={{
        p: 4,
        fontFamily: "Poppins",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        backgroundColor: "#fff",
      }}
    >
      <Box sx={{ fontSize: "20px", fontWeight: 600, mb: 2 }}>
        Default Workdays
      </Box>

      <Grid container spacing={2}>
        {DAYS.map((day) => (
          <Grid item key={day}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectedDays.has(day)}
                  onChange={() => toggleDay(day)}
                />
              }
              label={day}
              sx={{ fontFamily: "Poppins" }}
            />
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4, display: "flex", gap: 2 }}>
        <Button
          variant="outlined"
          onClick={handleCancelClick}
          disabled={loading}
          sx={{
            fontFamily: "Poppins",
            borderRadius: "20px",
            px: 3,
            py: 1,
          }}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleSave}
          disabled={loading}
          sx={{
            fontFamily: "Poppins",
            borderRadius: "20px",
            px: 3,
            py: 1,
            background: "linear-gradient(90deg,#2D71A2,#9193DE)",
            boxShadow: "none",
            "&:hover": { boxShadow: "none", opacity: 0.95 },
          }}
        >
          {loading ? "Saving..." : "Save"}
        </Button>
      </Box>

      {error && (
        <Box mt={2}>
          <Alert severity="error">{error}</Alert>
        </Box>
      )}

      <Dialog open={confirmOpen} onClose={handleConfirmNo}>
        <DialogTitle sx={{ fontFamily: "Poppins" }}>
          Unsaved Changes
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontFamily: "Poppins" }}>
            Are you sure you want to leave this page? Changes you made will not
            be saved.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleConfirmNo}
            sx={{ fontFamily: "Poppins" }}
          >
            No
          </Button>
          <Button
            onClick={handleConfirmYes}
            color="error"
            autoFocus
            sx={{ fontFamily: "Poppins" }}
          >
            Yes
          </Button>
        </DialogActions>
      </Dialog>

      <div className="mt-6">
        <AuditLogPanel serviceName={SERVICE_NAME} />
      </div>
    </Box>
  );
}