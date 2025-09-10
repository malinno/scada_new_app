import React from "react";
import {
  Alert,
  Snackbar,
  Slide,
  type SlideProps,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import type { AlertMessageProps } from "../../types/Alert";

// Hiệu ứng slide từ bên phải vào
function SlideTransition(props: SlideProps) {
  return <Slide {...props} direction="left" />;
}

// Mapping icon cho từng severity
const iconMapping = {
  success: <CheckCircleIcon fontSize="inherit" />,
  error: <ErrorIcon fontSize="inherit" />,
  warning: <WarningIcon fontSize="inherit" />,
  info: <InfoIcon fontSize="inherit" />,
};

const AlertMessage: React.FC<AlertMessageProps> = ({
  open,
  onClose,
  message,
  severity = "info",
  autoHideDuration = 3000,
}) => {
  const showCloseIcon = severity === "error";

  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
      TransitionComponent={SlideTransition}
    >
      <Alert
        severity={severity}
        onClose={showCloseIcon ? onClose : undefined}
        sx={{ width: "100%" }}
        iconMapping={iconMapping} // gắn icon tuỳ chỉnh
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export default AlertMessage;
