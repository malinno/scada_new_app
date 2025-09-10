import React, { useCallback, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardApi } from "../api";
import { useDashboardSignalR } from "./useDashboardSignalR";
import dayjs from "dayjs";

// Interface cho dữ liệu từ API
interface OvenDataPoint {
  intTemp: number; // Nhiệt độ nội áp
  platTemp: number; // Nhiệt độ khuôn
  pressure1: number; // Áp suất 1
  pressure2: number; // Áp suất 2
}

interface ChartDataPoint {
  time: string;
  noiAp: number; // Nhiệt độ nội áp
  khuon: number; // Nhiệt độ khuôn
  apSuat1: number; // Áp suất 1
  apSuat2: number; // Áp suất 2
}

interface UseTvViewDataProps {
  workshopId?: number;
  ovenId?: number;
  rangeMinutes?: number;
}

interface UseTvViewDataReturn {
  // API data
  trendData: {
    left: ChartDataPoint[];
    right: ChartDataPoint[];
  };
  isLoading: boolean;
  error: string | null;

  // Real-time data từ SignalR
  realTimeData: {
    left: OvenDataPoint | null;
    right: OvenDataPoint | null;
  };

  // SignalR connection status
  isConnected: boolean;
  isConnecting: boolean;
  signalRError: string | null;

  // Functions
  refetch: () => void;
}

export function useTvViewData({
  workshopId,
  ovenId,
  rangeMinutes = 15,
}: UseTvViewDataProps): UseTvViewDataReturn {
  // State cho real-time data
  const [realTimeData, setRealTimeData] = useState<{
    left: OvenDataPoint | null;
    right: OvenDataPoint | null;
  }>({
    left: null,
    right: null,
  });

  // Ref để theo dõi dữ liệu cuối cùng để tránh cập nhật không cần thiết
  const lastDataRef = useRef<{
    left: OvenDataPoint | null;
    right: OvenDataPoint | null;
  }>({
    left: null,
    right: null,
  });

  // API call để lấy trend data
  const {
    data: apiResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["oven-trend", ovenId, rangeMinutes],
    queryFn: () => DashboardApi.getOvenTrend(ovenId!, rangeMinutes),
    enabled: !!ovenId && !!rangeMinutes,
  });

  // Chuyển đổi API response thành chart data
  const trendData = React.useMemo(() => {
    // Kiểm tra data structure - có thể là {id: X, data: Array} hoặc Array trực tiếp
    const actualData = Array.isArray(apiResponse)
      ? apiResponse
      : (apiResponse as any)?.data;

    if (!actualData || !Array.isArray(actualData)) {
      return { left: [], right: [] };
    }

    const leftData: ChartDataPoint[] = actualData.map((item: any) => ({
      time: dayjs(item.dateChanged).format("HH:mm"),
      noiAp: item.left.intTemp,
      khuon: item.left.platTemp,
      apSuat1: item.left.pressure1 / 100, // Chuyển từ Pa sang MPa
      apSuat2: item.left.pressure2 / 100,
    }));

    const rightData: ChartDataPoint[] = actualData.map((item: any) => ({
      time: dayjs(item.dateChanged).format("HH:mm"),
      noiAp: item.right.intTemp,
      khuon: item.right.platTemp,
      apSuat1: item.right.pressure1 / 100, // Chuyển từ Pa sang MPa
      apSuat2: item.right.pressure2 / 100,
    }));

    return { left: leftData, right: rightData };
  }, [apiResponse]);

  // Hàm cập nhật real-time data
  const updateRealTimeData = useCallback(
    (newData: OvenDataPoint, side: "left" | "right") => {
      // Kiểm tra xem dữ liệu có hợp lệ không - chấp nhận mọi giá trị số, kể cả 0
      const isValidData =
        typeof newData.intTemp === "number" &&
        typeof newData.platTemp === "number" &&
        typeof newData.pressure1 === "number" &&
        typeof newData.pressure2 === "number";

      if (!isValidData) {
        return;
      }

      // Kiểm tra xem dữ liệu có thực sự thay đổi đáng kể không
      const lastData = lastDataRef.current[side];
      const hasChanged =
        !lastData ||
        Math.abs(lastData.intTemp - newData.intTemp) > 0.1 ||
        Math.abs(lastData.platTemp - newData.platTemp) > 0.1 ||
        Math.abs(lastData.pressure1 - newData.pressure1) > 0.1 ||
        Math.abs(lastData.pressure2 - newData.pressure2) > 0.1;

      if (!hasChanged) {
        return;
      }

      // Lưu dữ liệu cuối cùng
      lastDataRef.current[side] = newData;

      // Cập nhật state
      setRealTimeData((prev) => ({
        ...prev,
        [side]: newData,
      }));
    },
    []
  );

  // Xử lý dữ liệu từ SignalR
  const handleSignalRDataUpdate = useCallback(
    (data: any[]) => {
      if (!Array.isArray(data) || data.length === 0) {
        return;
      }

      // Tìm oven data cho ovenId hiện tại
      const ovenData = data.find((item) => item.id === ovenId);

      if (!ovenData) {
        return;
      }

      // Cập nhật dữ liệu cho bên trái
      if (ovenData.left) {
        updateRealTimeData(ovenData.left, "left");
      } else {
        // Fallback: thử tạo data mặc định nếu không có left data
        const fallbackLeftData = {
          intTemp: 0,
          platTemp: 0,
          pressure1: 0,
          pressure2: 0,
        };
        updateRealTimeData(fallbackLeftData, "left");
      }

      // Cập nhật dữ liệu cho bên phải
      if (ovenData.right) {
        updateRealTimeData(ovenData.right, "right");
      } else {
        // Fallback: thử tạo data mặc định nếu không có right data
        const fallbackRightData = {
          intTemp: 0,
          platTemp: 0,
          pressure1: 0,
          pressure2: 0,
        };
        updateRealTimeData(fallbackRightData, "right");
      }
    },
    [ovenId, updateRealTimeData]
  );

  // Kết nối SignalR
  const {
    isConnected,
    isConnecting,
    error: signalRError,
  } = useDashboardSignalR({
    workshopId,
    onDataUpdate: handleSignalRDataUpdate,
  });

  return {
    // API data
    trendData,
    isLoading,
    error: error ? String(error) : null,

    // Real-time data
    realTimeData,

    // SignalR status
    isConnected,
    isConnecting,
    signalRError,

    // Functions
    refetch,
  };
}
