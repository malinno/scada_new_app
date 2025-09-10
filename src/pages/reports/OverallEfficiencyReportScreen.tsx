import React from "react";
import { Box } from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { overallEfficiencyFilterConfig } from "../../configs/filterConfigs";

const OverallEfficiencyReportScreen: React.FC = () => {
  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={overallEfficiencyFilterConfig} />
    </Box>
  );
};

export default OverallEfficiencyReportScreen;
