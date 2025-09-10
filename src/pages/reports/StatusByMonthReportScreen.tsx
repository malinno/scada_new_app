import React from "react";
import { Box } from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { statusByMonthFilterConfig } from "../../configs/filterConfigs";

const StatusByMonthReportScreen: React.FC = () => {
  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={statusByMonthFilterConfig} />
    </Box>
  );
};

export default StatusByMonthReportScreen;
