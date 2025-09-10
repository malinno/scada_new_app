import React, { useState } from "react";
import { Box, ClickAwayListener } from "@mui/material";
import type { FilterConfig } from "../../types/Filter";
import FilterIcon from "./FilterIcon";
import FilterForm from "./FilterForm";

interface FilterWrapperProps {
  config: FilterConfig;
  className?: string;
}

const FilterWrapper: React.FC<FilterWrapperProps> = ({
  config,
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <Box
      sx={{
        position: "relative",
        display: "inline-block",
      }}
      className={className}
    >
      <FilterIcon onClick={handleToggle} />
      {isOpen && (
        <ClickAwayListener onClickAway={handleClose}>
          <Box
            sx={{
              position: "absolute",
              top: "100%",
              left: 0,
              zIndex: 1000,
              mt: 1,
            }}
          >
            <FilterForm config={config} isOpen={isOpen} />
          </Box>
        </ClickAwayListener>
      )}
    </Box>
  );
};

export default FilterWrapper;
