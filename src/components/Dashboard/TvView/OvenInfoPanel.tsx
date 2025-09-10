import { Box, Typography } from "@mui/material";
import InfoItem from "./InfoItem";
import type { OvenData } from "../../../types/OvenData";

interface OvenInfoPanelProps {
  side: "left" | "right";
  ovenData: OvenData;
}

export default function OvenInfoPanel({ side, ovenData }: OvenInfoPanelProps) {
  const sideData = side === "left" ? ovenData.left : ovenData.right;
  const sideLabel = side === "left" ? "Trái" : "Phải";

  return (
    <Box
      sx={{
        border: "1px solid #ccc",
        bgcolor: "#f5f5f5",
        height: "calc(100vh - 154px)",
        p: 1,
      }}
    >
      <Typography variant="h6" color="red" fontWeight="bold" mb={1}>
        {sideLabel}
      </Typography>
      <InfoItem
        label="Trạng thái khuôn:"
        value={sideData.cycleTime > 0 ? "Chạy" : "Dừng"}
        color={sideData.cycleTime > 0 ? "green" : "red"}
      />
      <InfoItem label="Mã hàng:" value={sideData.code || "N/A"} color="blue" />
      <InfoItem label="Sản lượng:" value={ovenData.actual} color="green" />
      <InfoItem
        label="Step đang chạy:"
        value={sideData.cycleTime}
        color="green"
      />
      <InfoItem
        label="TG cài đặt step:"
        value={`${Math.floor(ovenData.cycleTime / 60)}:${(
          ovenData.cycleTime % 60
        )
          .toString()
          .padStart(2, "0")}`}
        color="blue"
      />
      <InfoItem
        label="TG chạy step thực tế:"
        value={`${Math.floor(sideData.cycleTime / 60)}:${(
          sideData.cycleTime % 60
        )
          .toString()
          .padStart(2, "0")}`}
        color="green"
      />
    </Box>
  );
}
