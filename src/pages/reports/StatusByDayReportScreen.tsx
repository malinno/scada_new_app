import React from "react";
import { Box } from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { statusByDayFilterConfig } from "../../configs/filterConfigs";

const StatusByDayReportScreen: React.FC = () => {
  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={statusByDayFilterConfig} />
    </Box>
  );
};

export default StatusByDayReportScreen;
