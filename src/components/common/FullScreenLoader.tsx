import React from "react";
import { Backdrop, CircularProgress, Typography, Box } from "@mui/material";

export interface FullScreenLoaderProps {
  open: boolean;
  label?: string;
  zIndex?: number;
}

const FullScreenLoader: React.FC<FullScreenLoaderProps> = ({
  open,
  label,
  zIndex,
}) => {
  return (
    <Backdrop
      sx={{
        color: "#fff",
        zIndex: (theme) => zIndex ?? theme.zIndex.modal + 1,
        flexDirection: "column",
      }}
      open={open}
    >
      <CircularProgress color="inherit" />
      {label ? (
        <Box mt={2}>
          <Typography variant="body2" sx={{ color: "#fff" }}>
            {label}
          </Typography>
        </Box>
      ) : null}
    </Backdrop>
  );
};

export default FullScreenLoader;
