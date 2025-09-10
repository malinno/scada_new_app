import type { AlertColor } from "@mui/material";

export interface AlertMessageProps {
  open: boolean;
  onClose: () => void;
  message: string;
  severity?: AlertColor; // "error" | "warning" | "info" | "success"
  autoHideDuration?: number;
}