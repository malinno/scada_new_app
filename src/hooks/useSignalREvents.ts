import { useEffect, useCallback } from 'react';

interface UseSignalREventsProps {
  onOvenStatusUpdate?: (ovenId: number, status: any) => void;
  onAlertReceived?: (alert: any) => void;
  onDataUpdate?: (data: any) => void;
}

export const useSignalREvents = ({
  onOvenStatusUpdate,
  onAlertReceived,
  onDataUpdate,
}: UseSignalREventsProps = {}) => {
  
  // Lắng nghe cập nhật trạng thái lò
  const handleOvenStatusUpdate = useCallback((event: CustomEvent) => {
    const { ovenId, status } = event.detail;
    onOvenStatusUpdate?.(ovenId, status);
  }, [onOvenStatusUpdate]);

  // Lắng nghe cảnh báo
  const handleAlertReceived = useCallback((event: CustomEvent) => {
    const alert = event.detail;
    onAlertReceived?.(alert);
  }, [onAlertReceived]);

  // Lắng nghe cập nhật dữ liệu
  const handleDataUpdate = useCallback((event: CustomEvent) => {
    const data = event.detail;
    onDataUpdate?.(data);
  }, [onDataUpdate]);

  useEffect(() => {
    // Đăng ký lắng nghe các events
    window.addEventListener('ovenStatusUpdated', handleOvenStatusUpdate as EventListener);
    window.addEventListener('alertReceived', handleAlertReceived as EventListener);
    window.addEventListener('dataUpdated', handleDataUpdate as EventListener);

    // Cleanup
    return () => {
      window.removeEventListener('ovenStatusUpdated', handleOvenStatusUpdate as EventListener);
      window.removeEventListener('alertReceived', handleAlertReceived as EventListener);
      window.removeEventListener('dataUpdated', handleDataUpdate as EventListener);
    };
  }, [handleOvenStatusUpdate, handleAlertReceived, handleDataUpdate]);

  // Helper functions để emit events
  const emitOvenStatusUpdate = useCallback((ovenId: number, status: any) => {
    const event = new CustomEvent('ovenStatusUpdated', {
      detail: { ovenId, status }
    });
    window.dispatchEvent(event);
  }, []);

  const emitAlertReceived = useCallback((alert: any) => {
    const event = new CustomEvent('alertReceived', {
      detail: alert
    });
    window.dispatchEvent(event);
  }, []);

  const emitDataUpdate = useCallback((data: any) => {
    const event = new CustomEvent('dataUpdated', {
      detail: data
    });
    window.dispatchEvent(event);
  }, []);

  return {
    emitOvenStatusUpdate,
    emitAlertReceived,
    emitDataUpdate,
  };
};
