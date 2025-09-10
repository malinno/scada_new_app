import { Box } from "@mui/material";
import ScadaMonitor from "../ScadaMonitor";
import TemperaturePressureChart from "./TemperaturePressureChart";
import type { OvenData } from "../../../types/OvenData";

interface TvViewContentProps {
  activeTab: "sodo" | "bieudo";
  ovenData: OvenData;
  realTimeData?: any;
}

export default function TvViewContent({
  activeTab,
  ovenData,
  realTimeData,
}: TvViewContentProps) {
  return (
    <Box sx={{ flex: 1 }}>
      {activeTab === "sodo" ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <ScadaMonitor />
        </Box>
      ) : (
        <TemperaturePressureChart
          ovenData={ovenData}
          realTimeData={realTimeData}
        />
      )}
    </Box>
  );
}
