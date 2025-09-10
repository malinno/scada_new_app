import { useEffect, useRef, useState, useCallback } from "react";
import {
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";
import config from "../configs/env";

interface UseSignalROptions {
  autoReconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

interface UseSignalRReturn {
  connection: HubConnection | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  sendMessage: (methodName: string, ...args: any[]) => Promise<void>;
  on: (methodName: string, callback: (...args: any[]) => void) => void;
  off: (methodName: string, callback: (...args: any[]) => void) => void;
  hasMethod: (methodName: string) => boolean;
  registerMessage: (
    messageType: number,
    messageName: string,
    objectId?: string | number | null
  ) => Promise<void>;
  unregisterMessage: (messageType: string) => Promise<void>;
}

export const useSignalR = (
  options: UseSignalROptions = {}
): UseSignalRReturn => {
  const {
    autoReconnect = true,
    reconnectInterval = 5000,
    maxReconnectAttempts = 10,
  } = options;

  const connectionRef = useRef<HubConnection | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // Tạo kết nối SignalR - chỉ tạo một lần
  const createConnection = useCallback(() => {
    if (!config.signalRHubUrl) {
      throw new Error("SignalR Hub URL không được cấu hình");
    }

    // Đang kết nối đến SignalR Hub

    return (
      new HubConnectionBuilder()
        .withUrl(config.signalRHubUrl, {
          // Thêm timeout cho negotiation
          timeout: 30000, // 30 giây
          // Để SignalR tự động chọn transport phù hợp nhất
          // (WebSockets, Server-Sent Events, Long Polling)
        })
        // Tạm thời tắt automatic reconnect để tránh kết nối liên tục
        // .withAutomaticReconnect({
        //   nextRetryDelayInMilliseconds: (retryContext) => {
        //     if (retryContext.previousRetryCount === 0) {
        //       return 0;
        //     }
        //     if (retryContext.previousRetryCount < 3) {
        //       return 2000; // Tăng thời gian chờ giữa các lần retry
        //     }
        //     return 10000; // Tăng thời gian chờ cho các lần retry sau
        //   },
        // })
        .configureLogging(LogLevel.Information)
        .build()
    );
  }, []);

  // Kết nối
  const connect = useCallback(async () => {
    // Kiểm tra trạng thái hiện tại
    if (connectionRef.current?.state === "Connected") {
      return;
    }

    if (isConnecting) {
      return;
    }

    // Nếu đã có connection nhưng chưa kết nối, dừng nó trước
    if (
      connectionRef.current &&
      connectionRef.current.state !== "Disconnected"
    ) {
      try {
        await connectionRef.current.stop();
        // Đợi một chút để connection chuyển về Disconnected
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (err) {
        // Silent fail để tránh spam console
      }
    }

    try {
      setIsConnecting(true);
      setError(null);

      // Thêm delay nhỏ trước khi kết nối để tránh race condition
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Chỉ tạo connection mới nếu chưa có hoặc đã disconnect
      if (!connectionRef.current) {
        const connection = createConnection();
        connectionRef.current = connection;

        // Xử lý sự kiện kết nối
        connection.onclose(() => {
          setIsConnected(false);

          if (
            autoReconnect &&
            reconnectAttemptsRef.current < maxReconnectAttempts
          ) {
            reconnectAttemptsRef.current++;
            reconnectTimeoutRef.current = setTimeout(() => {
              connect();
            }, reconnectInterval);
          }
        });

        // Xử lý lỗi
        connection.onreconnecting(() => {
          setIsConnected(false);
        });

        connection.onreconnected(() => {
          setIsConnected(true);
          reconnectAttemptsRef.current = 0;
        });
      }

      await connectionRef.current.start();

      setIsConnected(true);
      reconnectAttemptsRef.current = 0;
    } catch (err) {
      let errorMessage = "Không thể kết nối SignalR";

      if (err instanceof Error) {
        // Xử lý các lỗi cụ thể
        if (
          err.message.includes("negotiate") ||
          err.message.includes("ERR_FAILED")
        ) {
          errorMessage =
            "Không thể kết nối đến SignalR Hub. Vui lòng kiểm tra backend có hỗ trợ endpoint /negotiate không.";
        } else if (err.message.includes("CORS")) {
          errorMessage = "Lỗi CORS. Backend cần mở CORS cho SignalR.";
        } else if (err.message.includes("stopped during negotiation")) {
          errorMessage =
            "Kết nối bị dừng trong quá trình negotiation. Server có thể không hỗ trợ negotiate endpoint hoặc network timeout.";
        } else if (err.message.includes("timeout")) {
          errorMessage =
            "Timeout khi kết nối SignalR. Server có thể đang quá tải hoặc network chậm.";
        } else {
          errorMessage = err.message;
        }
      }
      setError(errorMessage);

      if (
        autoReconnect &&
        reconnectAttemptsRef.current < maxReconnectAttempts
      ) {
        reconnectAttemptsRef.current++;
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, reconnectInterval);
      }
    } finally {
      setIsConnecting(false);
    }
  }, [
    autoReconnect,
    reconnectInterval,
    maxReconnectAttempts,
    createConnection,
  ]);

  // Ngắt kết nối
  const disconnect = useCallback(async () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (connectionRef.current) {
      try {
        await connectionRef.current.stop();
      } catch (err) {
        // Silent fail để tránh spam console
      } finally {
        connectionRef.current = null;
        setIsConnected(false);
        reconnectAttemptsRef.current = 0;
      }
    }
  }, []);

  // Gửi tin nhắn
  const sendMessage = useCallback(
    async (methodName: string, ...args: any[]) => {
      if (
        !connectionRef.current ||
        connectionRef.current.state !== "Connected"
      ) {
        throw new Error("SignalR chưa kết nối");
      }

      try {
        await connectionRef.current.invoke(methodName, ...args);
      } catch (err) {
        // Silent fail để tránh spam console
        throw err;
      }
    },
    []
  );

  // Đăng ký lắng nghe sự kiện
  const on = useCallback(
    (methodName: string, callback: (...args: any[]) => void) => {
      if (connectionRef.current) {
        connectionRef.current.on(methodName, callback);
      }
    },
    []
  );

  // Hủy đăng ký lắng nghe sự kiện
  const off = useCallback(
    (methodName: string, callback: (...args: any[]) => void) => {
      if (connectionRef.current) {
        connectionRef.current.off(methodName, callback);
      }
    },
    []
  );

  // Kiểm tra xem method có tồn tại không
  const hasMethod = useCallback((_methodName: string) => {
    return connectionRef.current?.state === "Connected";
  }, []);

  // Đăng ký message type
  const registerMessage = useCallback(
    async (
      messageType: number,
      messageName: string,
      objectId?: string | number | null
    ) => {
      if (
        !connectionRef.current ||
        connectionRef.current.state !== "Connected"
      ) {
        throw new Error("SignalR chưa kết nối");
      }

      try {
        await connectionRef.current.invoke(
          "RegisterMessage",
          messageType,
          messageName,
          objectId
        );
      } catch (err) {
        // Silent fail để tránh spam console
        throw err;
      }
    },
    []
  );

  // Hủy đăng ký message type
  const unregisterMessage = useCallback(async (messageType: string) => {
    if (!connectionRef.current || connectionRef.current.state !== "Connected") {
      throw new Error("SignalR chưa kết nối");
    }

    try {
      await connectionRef.current.invoke("UnregisterMessage", messageType);
    } catch (err) {
      // Silent fail để tránh spam console
      throw err;
    }
  }, []);

  // Test kết nối trước khi thực sự kết nối (không sử dụng nữa)
  // const testConnection = useCallback(async () => {
  //   // Function này đã được bỏ qua vì server không hỗ trợ negotiate endpoint
  //   return false;
  // }, []);

  // Tự động kết nối khi component mount
  useEffect(() => {
    let mounted = true;

    const initializeConnection = async () => {
      // Chỉ kết nối nếu có URL hợp lệ và chưa kết nối
      if (config.signalRHubUrl && !isConnected && !isConnecting && mounted) {
        await connect();
      }
    };

    // Delay nhỏ để tránh race condition
    const timeoutId = setTimeout(initializeConnection, 100);

    // Cleanup khi component unmount
    return () => {
      mounted = false;
      clearTimeout(timeoutId);
      disconnect();
    };
  }, []); // Chỉ chạy một lần khi mount

  return {
    connection: connectionRef.current,
    isConnected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendMessage,
    on,
    off,
    hasMethod,
    registerMessage,
    unregisterMessage,
  };
};
