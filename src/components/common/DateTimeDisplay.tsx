import React from "react";
import { Typography, Box } from "@mui/material";

const DateTimeDisplay: React.FC = () => {
  const [date, setDate] = React.useState("");
  const [time, setTime] = React.useState("");

  React.useEffect(() => {
    const update = () => {
      const now = new Date();
      const d = now.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      const t = now.toLocaleTimeString("vi-VN", { hour12: false });
      setDate(d);
      setTime(t);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box sx={{ display: "flex", alignItems: "center", mr: 2 }}>
      <Typography
        sx={{
          color: "#00c853",
          fontWeight: 700,
          fontFamily: "monospace",
          fontSize: 16,
          mr: 1,
        }}
      >
        {date}
      </Typography>
      <Typography
        sx={{
          color: "#00c853",
          fontWeight: 700,
          fontFamily: "monospace",
          fontSize: 16,
        }}
      >
        {time}
      </Typography>
    </Box>
  );
};

export default DateTimeDisplay;
