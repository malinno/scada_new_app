import { useState, useEffect, useCallback } from 'react';
import type { AlertColor } from '@mui/material';

interface AlertData {
  message: string;
  severity: AlertColor;
  autoHideDuration?: number;
}

export const useAlertMessage = () => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<AlertColor>('info');
  const [autoHideDuration, setAutoHideDuration] = useState(3000);

  const showAlert = useCallback((data: AlertData) => {
    setMessage(data.message);
    setSeverity(data.severity);
    setAutoHideDuration(data.autoHideDuration || 3000);
    setOpen(true);
  }, []);

  const hideAlert = useCallback(() => {
    setOpen(false);
  }, []);

  // Lắng nghe events từ SignalR
  useEffect(() => {
    const handleAlertReceived = (event: CustomEvent) => {
      const alertData = event.detail;
      showAlert(alertData);
    };

    // Đăng ký lắng nghe event
    window.addEventListener('alertReceived', handleAlertReceived as EventListener);

    // Cleanup
    return () => {
      window.removeEventListener('alertReceived', handleAlertReceived as EventListener);
    };
  }, [showAlert]);

  return {
    open,
    message,
    severity,
    autoHideDuration,
    onClose: hideAlert,
  };
};
