import { Box, Typography, Link, Button, ButtonGroup } from "@mui/material";
import DateTimeNow from "../../../utils/DataTimeNow";
import type { OvenData } from "../../../types/OvenData";

interface TvViewHeaderProps {
  ovenData: OvenData;
  activeTab: "sodo" | "bieudo";
  onTabChange: (tab: "sodo" | "bieudo") => void;
}

export default function TvViewHeader({
  ovenData,
  activeTab,
  onTabChange,
}: TvViewHeaderProps) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "1.2fr 1fr 1.2fr auto",
        alignItems: "center",
        gap: 1,
        bgcolor: "#f0f0f0",
        p: 1,
        borderBottom: "1px solid #ccc",
      }}
    >
      <Typography sx={{ fontSize: "16px", fontWeight: "bold" }}>
        Tên máy: <Link href="#">OVEN {ovenData.name}</Link>
      </Typography>

      <DateTimeNow />

      <Typography sx={{ fontSize: "16px", fontWeight: "bold" }}>
        Công nhân vận hành: <b>{ovenData.operatorName || "N/A"}</b>
      </Typography>

      <Box sx={{ textAlign: "center" }}>
        <ButtonGroup size="small" variant="contained">
          <Button
            onClick={() => onTabChange("sodo")}
            sx={{
              bgcolor: activeTab === "sodo" ? "#1677FF" : "#cfd8dc",
              "&:hover": {
                bgcolor: activeTab === "sodo" ? "#156fe0" : "#b0bec5",
              },
            }}
          >
            Sơ đồ
          </Button>
          <Button
            onClick={() => onTabChange("bieudo")}
            sx={{
              bgcolor: activeTab === "bieudo" ? "#1677FF" : "#cfd8dc",
              "&:hover": {
                bgcolor: activeTab === "bieudo" ? "#156fe0" : "#b0bec5",
              },
            }}
          >
            Biểu đồ
          </Button>
        </ButtonGroup>
      </Box>
    </Box>
  );
}
