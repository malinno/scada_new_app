import { useEffect, useCallback } from "react";
import { useSignalR } from "./useSignalR";
import type { DashboardOverviewItem } from "../api";

interface UseDashboardSignalRProps {
  workshopId?: number;
  onDataUpdate?: (data: DashboardOverviewItem[]) => void;
  onConnectionStatusChange?: (connected: boolean) => void;
}

interface UseDashboardSignalRReturn {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  sendMessage: (methodName: string, ...args: any[]) => Promise<void>;
}

export const useDashboardSignalR = ({
  workshopId,
  onDataUpdate,
  onConnectionStatusChange,
}: UseDashboardSignalRProps): UseDashboardSignalRReturn => {
  const {
    connection,
    isConnected,
    isConnecting,
    error,
    sendMessage,
    on,
    off,
    registerMessage,
    unregisterMessage,
  } = useSignalR({
    autoReconnect: true, // Bật lại auto reconnect khi CORS đã fix
    reconnectInterval: 3000,
    maxReconnectAttempts: 15,
  });

  // Hàm làm tròn số đệ quy cho nested objects
  const roundNumbers = (obj: any): any => {
    if (obj === null || obj === undefined) {
      return obj;
    }

    if (typeof obj === "number") {
      return Math.round(obj * 10) / 10;
    }

    if (Array.isArray(obj)) {
      return obj.map(roundNumbers);
    }

    if (typeof obj === "object") {
      const roundedObj: any = {};
      Object.keys(obj).forEach((key) => {
        roundedObj[key] = roundNumbers(obj[key]);
      });
      return roundedObj;
    }

    return obj;
  };

  // Lắng nghe MSG_MACHINE_DATA từ SignalR - Đây là message chính để cập nhật dữ liệu SCADA
  const handleMachineDataUpdate = useCallback(
    (data: any) => {
      // Kiểm tra và xử lý dữ liệu từ MSG_MACHINE_DATA
      if (Array.isArray(data) && data.length > 0) {
        // Làm tròn các số trong dữ liệu (bao gồm nested objects)
        const roundedData = data.map((item: any) => roundNumbers(item));
        onDataUpdate?.(roundedData);
      } else if (data && typeof data === "object") {
        // Nếu nhận được object đơn lẻ, wrap thành array và làm tròn
        const roundedItem = roundNumbers(data);
        const dataArray = [roundedItem];
        onDataUpdate?.(dataArray);
      }
    },
    [onDataUpdate, roundNumbers]
  );

  // Đăng ký các event listeners - Luôn lắng nghe ngay cả khi không đăng ký được
  useEffect(() => {
    if (!connection) return;

    // Lắng nghe MSG_MACHINE_DATA từ SignalR - Message chính
    on("MSG_MACHINE_DATA", handleMachineDataUpdate);

    // Cleanup listeners
    return () => {
      off("MSG_MACHINE_DATA", handleMachineDataUpdate);
    };
  }, [connection, on, off, handleMachineDataUpdate]);

  // Thông báo thay đổi trạng thái kết nối
  useEffect(() => {
    onConnectionStatusChange?.(isConnected);
  }, [isConnected, onConnectionStatusChange]);

  // Đăng ký message types và vào group workshop khi kết nối thành công
  // Lưu ý: Nếu server không hỗ trợ RegisterMessage, ứng dụng vẫn hoạt động bình thường
  // vì event listeners vẫn được đăng ký và có thể nhận messages từ server
  useEffect(() => {
    if (isConnected && connection) {
      // Kiểm tra xem method có tồn tại không trước khi gọi
      if (connection.state === "Connected") {
        const registerMessages = async () => {
          try {
            // Đăng ký MSG_MACHINE_DATA
            try {
              await registerMessage(3, "MSG_MACHINE_DATA", null);
            } catch (registerErr) {
              // Silent fail - không cần log
            }
          } catch (err) {
            // Silent fail - không cần log
          }
        };

        registerMessages();
      }
    }
  }, [isConnected, workshopId, connection, sendMessage, registerMessage]);

  // Hủy đăng ký messages và rời khỏi group workshop khi component unmount
  useEffect(() => {
    return () => {
      if (isConnected && connection) {
        if (connection.state === "Connected") {
          const unregisterMessages = async () => {
            try {
              // Hủy đăng ký MSG_MACHINE_DATA
              try {
                await unregisterMessage("MSG_MACHINE_DATA");
              } catch (unregisterErr) {
                // Silent fail - không cần log
              }
            } catch (err) {
              // Silent fail - không cần log
            }
          };

          unregisterMessages();
        }
      }
    };
  }, [isConnected, workshopId, connection, sendMessage, unregisterMessage]);

  return {
    isConnected,
    isConnecting,
    error,
    sendMessage,
  };
};
