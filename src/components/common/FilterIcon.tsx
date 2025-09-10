import React from "react";
import { IconButton, Tooltip } from "@mui/material";
import { FilterList as FilterIconSvg } from "@mui/icons-material";

interface FilterIconProps {
  onClick: () => void;
  className?: string;
}

const FilterIcon: React.FC<FilterIconProps> = ({ onClick, className = "" }) => {
  return (
    <Tooltip title="Mở bộ lọc" arrow>
      <IconButton
        onClick={onClick}
        sx={{
          backgroundColor: "primary.main",
          color: "white",
          "&:hover": {
            backgroundColor: "primary.dark",
          },
          width: 40,
          height: 40,
          borderRadius: 1,
        }}
        className={className}
        aria-label="Mở bộ lọc"
      >
        <FilterIconSvg />
      </IconButton>
    </Tooltip>
  );
};

export default FilterIcon;
