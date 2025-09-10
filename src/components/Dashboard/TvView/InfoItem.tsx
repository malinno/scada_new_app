import { Box, Typography } from "@mui/material";

interface InfoItemProps {
  label: string;
  value: string | number;
  color?: string;
}

export default function InfoItem({ label, value, color }: InfoItemProps) {
  return (
    <Box
      sx={{
        border: "1px solid #ddd",
        bgcolor: "#fff",
        p: 1,
        mb: 1,
        height: "95px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <Typography variant="body2">{label}</Typography>
      <Typography
        variant="body2"
        sx={{
          textAlign: "right",
          color: color || "inherit",
          fontWeight: "bold",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}
