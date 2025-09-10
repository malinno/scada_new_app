import { useState, useEffect, useCallback } from "react";
import { useSignalR } from "./useSignalR";

interface RealtimeChartData {
  time: string;
  left: {
    intTemp: number;
    platTemp: number;
    pressure1: number;
  };
  right: {
    intTemp: number;
    platTemp: number;
    pressure1: number;
  };
}

interface UseRealtimeChartProps {
  ovenId: number;
  maxDataPoints?: number;
}

export const useRealtimeChart = ({
  ovenId,
  maxDataPoints = 100,
}: UseRealtimeChartProps) => {
  const [chartData, setChartData] = useState<RealtimeChartData[]>([]);
  const { connection } = useSignalR();

  // Hàm thêm data mới vào chart
  const addDataPoint = useCallback(
    (newData: RealtimeChartData) => {
      setChartData((prev) => {
        const updated = [...prev, newData];
        // Giữ chỉ maxDataPoints điểm dữ liệu gần nhất
        if (updated.length > maxDataPoints) {
          return updated.slice(-maxDataPoints);
        }
        return updated;
      });
    },
    [maxDataPoints]
  );

  // Hàm xử lý data từ SignalR
  const handleOvenDataUpdate = useCallback(
    (data: any) => {
      if (data.ovenId === ovenId) {
        const newDataPoint: RealtimeChartData = {
          time: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
          left: {
            intTemp: data.left?.intTemp || 0,
            platTemp: data.left?.platTemp || 0,
            pressure1: data.left?.pressure1 || 0,
          },
          right: {
            intTemp: data.right?.intTemp || 0,
            platTemp: data.right?.platTemp || 0,
            pressure1: data.right?.pressure1 || 0,
          },
        };
        addDataPoint(newDataPoint);
      }
    },
    [ovenId, addDataPoint]
  );

  // Kết nối SignalR khi component mount
  useEffect(() => {
    if (connection) {
      // Lắng nghe event cập nhật dữ liệu lò
      connection.on("OvenDataUpdated", handleOvenDataUpdate);

      // Lắng nghe event cập nhật nhiệt độ
      connection.on("TemperatureUpdated", handleOvenDataUpdate);

      // Lắng nghe event cập nhật áp suất
      connection.on("PressureUpdated", handleOvenDataUpdate);

      return () => {
        connection.off("OvenDataUpdated", handleOvenDataUpdate);
        connection.off("TemperatureUpdated", handleOvenDataUpdate);
        connection.off("PressureUpdated", handleOvenDataUpdate);
      };
    }
  }, [connection, handleOvenDataUpdate]);

  // Hàm clear data
  const clearData = useCallback(() => {
    setChartData([]);
  }, []);

  // Hàm lấy data theo side
  const getDataBySide = useCallback(
    (side: "left" | "right") => {
      return chartData.map((point) => ({
        time: point.time,
        intTemp: point[side].intTemp,
        platTemp: point[side].platTemp,
        pressure1: point[side].pressure1 / 100, // Chuyển từ Pa sang MPa
      }));
    },
    [chartData]
  );

  return {
    chartData,
    getDataBySide,
    clearData,
    isConnected: !!connection,
  };
};
