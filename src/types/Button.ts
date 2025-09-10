import type { ButtonProps } from "@mui/material";
export type CustomColor = "primary" | "info" | "success" | "warning" | "error";
export interface CustomButtonProps extends Omit<ButtonProps, "color"> {
  colorType?: CustomColor;
}