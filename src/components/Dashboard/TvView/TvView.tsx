import React from "react";
import { Box, Grid } from "@mui/material";
import { useParams, useSearchParams } from "react-router-dom";
import { useOvenData } from "../../../hooks/useOvenData";
import { useDashboardSignalR } from "../../../hooks/useDashboardSignalR";
import {
  OvenInfoPanel,
  TvViewHeader,
  TvViewContent,
  TvViewLoading,
  TvViewError,
} from "./index";

export default function TvView() {
  const { ovenId } = useParams<{ ovenId: string }>();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = React.useState<"sodo" | "bieudo">("sodo");

  // Lấy workshopId từ URL params hoặc search params
  const workshopId = searchParams.get("workshopId")
    ? parseInt(searchParams.get("workshopId")!)
    : undefined;

  const ovenIdNumber = ovenId ? parseInt(ovenId) : undefined;

  // Sử dụng hook để lấy data
  const { ovenData, isLoading, error } = useOvenData(workshopId, ovenIdNumber);

  // State cho real-time data
  const [realTimeData, setRealTimeData] = React.useState<any>(null);

  // Kết nối SignalR
  useDashboardSignalR({
    workshopId,
    onDataUpdate: (data) => {
      // Tìm oven data cho ovenId hiện tại
      const ovenData = data.find((item: any) => item.id === ovenIdNumber);
      if (ovenData) {
        setRealTimeData(ovenData);
      }
    },
  });

  // Loading state
  if (isLoading) {
    return <TvViewLoading />;
  }

  // Error state
  if (error || !ovenData) {
    return (
      <TvViewError
        error={error}
        ovenId={ovenIdNumber}
        workshopId={workshopId}
      />
    );
  }

  return (
    <Box sx={{ p: 1, bgcolor: "#e0e0e0", height: "calc(100vh - 140px)" }}>
      <Grid container spacing={1} sx={{ height: "calc(100vh - 153px)" }}>
        {/* LEFT PANEL */}
        <Grid size={{ xs: 2 }}>
          <OvenInfoPanel side="left" ovenData={ovenData} />
        </Grid>

        {/* CENTER PANEL */}
        <Grid size={{ xs: 8 }}>
          <Box
            sx={{
              bgcolor: "white",
              border: "1px solid #ccc",
              height: "calc(100vh - 138px)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <TvViewHeader
              ovenData={ovenData}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
            <TvViewContent
              activeTab={activeTab}
              ovenData={ovenData}
              realTimeData={realTimeData}
            />
          </Box>
        </Grid>

        {/* RIGHT PANEL */}
        <Grid size={{ xs: 2 }}>
          <OvenInfoPanel side="right" ovenData={ovenData} />
        </Grid>
      </Grid>
    </Box>
  );
}
