import React from "react";
import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import type { CustomButtonProps, CustomColor } from "../../types/Button";

const colorMap: Record<CustomColor, string> = {
  primary: "#36347D",
  info: "#1677FF",
  success: "#3C8618",
  warning: "#FFA500",
  error: "#F00000",
};

// dùng shouldForwardProp để chặn không đưa colorType xuống DOM
const StyledButton = styled(Button, {
  shouldForwardProp: (prop) => prop !== "colorType",
})<{ colorType: CustomColor }>(({ colorType }) => ({
  backgroundColor: colorMap[colorType],
  color: "#fff",
  textTransform: "none",
  "&:hover": {
    backgroundColor: colorMap[colorType],
    opacity: 0.85,
  },
}));

const CustomButton: React.FC<CustomButtonProps> = ({
  children,
  colorType = "primary",
  ...rest
}) => {
  return (
    <StyledButton colorType={colorType} {...rest}>
      {children}
    </StyledButton>
  );
};

export default CustomButton;
