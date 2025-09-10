import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  DashboardApi,
  type DashboardOverview,
  type DashboardOverviewItem,
} from "../../api";

import GridViewCards from "./GridViewCards";
import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import { mapOverviewItemToRow, type CommonRow } from "./dashboardTransforms";
import { useDashboardSignalR } from "../../hooks";

export default function GridViewCardsConnected({
  workshopId,
}: {
  workshopId?: number;
}) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard-overview", workshopId],
    queryFn: () =>
      workshopId
        ? DashboardApi.getOverview(workshopId)
        : Promise.resolve([] as DashboardOverview),
    enabled: !!workshopId,
    staleTime: 10_000, // optional
  });

  // State để lưu dữ liệu real-time
  const [realTimeData, setRealTimeData] = React.useState<
    DashboardOverviewItem[]
  >([]);

  // State để lưu trữ giá trị cuối cùng từ SignalR cho mỗi oven (không bao giờ reset về 0)
  const [lastSignalRData, setLastSignalRData] = React.useState<
    Map<number, DashboardOverviewItem>
  >(new Map());

  // Sử dụng SignalR để nhận dữ liệu real-time
  useDashboardSignalR({
    workshopId,
    onDataUpdate: (newData) => {
      // Cập nhật dữ liệu real-time ngay lập tức
      setRealTimeData(newData);

      // Lưu trữ dữ liệu cuối cùng từ SignalR cho mỗi oven
      setLastSignalRData((prev) => {
        const newMap = new Map(prev);
        newData.forEach((item) => {
          newMap.set(item.id, item);
        });
        return newMap;
      });
    },

    onConnectionStatusChange: (connected) => {
      // Có thể hiển thị indicator trạng thái kết nối
      if (connected) {
      }
    },
  });

  const rows: CommonRow[] = React.useMemo(() => {
    // Bắt đầu với dữ liệu từ API làm base
    const baseData = data || [];

    // Hàm làm tròn số đến 2 chữ số thập phân
    const roundToTwoDecimals = (value: number | null | undefined): number => {
      if (value === null || value === undefined) return 0;
      return Math.round(value * 100) / 100;
    };

    // Nếu có dữ liệu real-time, merge với base data dựa trên id
    if (realTimeData.length > 0) {
      // Tạo map từ real-time data để dễ lookup
      const realTimeMap = new Map(realTimeData.map((item) => [item.id, item]));

      // Merge dữ liệu: ưu tiên real-time, fallback về dữ liệu SignalR cuối cùng, cuối cùng mới về API data
      const mergedData = baseData.map((apiItem) => {
        const realTimeItem = realTimeMap.get(apiItem.id);
        const lastSignalRItem = lastSignalRData.get(apiItem.id);

        // Ưu tiên: realTimeItem > lastSignalRItem > apiItem
        const dataToUse = realTimeItem || lastSignalRItem;

        if (dataToUse) {
          // Có dữ liệu SignalR cho oven này, merge các field cần thiết
          // Hàm helper để chỉ cập nhật khi có dữ liệu SignalR hợp lệ (không phải null/undefined)
          // Một khi đã có SignalR thì không bao giờ reset về 0 nữa
          const getValidValue = (
            signalRValue: number | null | undefined,
            apiValue: number | null | undefined
          ): number => {
            if (signalRValue !== null && signalRValue !== undefined) {
              return signalRValue; // Chấp nhận mọi giá trị từ SignalR, kể cả 0
            }
            return apiValue ?? 0;
          };

          return {
            ...apiItem, // Giữ nguyên tất cả dữ liệu từ API
            // Chỉ cập nhật các field real-time với làm tròn
            left: {
              ...apiItem.left,
              intTemp: roundToTwoDecimals(
                getValidValue(dataToUse.left?.intTemp, apiItem.left?.intTemp)
              ),
              platTemp: roundToTwoDecimals(
                getValidValue(dataToUse.left?.platTemp, apiItem.left?.platTemp)
              ),
              pressure1: roundToTwoDecimals(
                getValidValue(
                  dataToUse.left?.pressure1,
                  apiItem.left?.pressure1
                )
              ),
              pressure2: roundToTwoDecimals(
                getValidValue(
                  dataToUse.left?.pressure2,
                  apiItem.left?.pressure2
                )
              ),
              cycleTime: roundToTwoDecimals(
                getValidValue(
                  dataToUse.left?.cycleTime,
                  apiItem.left?.cycleTime
                )
              ),
              code: dataToUse.left?.code ?? apiItem.left?.code,
            },
            right: {
              ...apiItem.right,
              intTemp: roundToTwoDecimals(
                getValidValue(dataToUse.right?.intTemp, apiItem.right?.intTemp)
              ),
              platTemp: roundToTwoDecimals(
                getValidValue(
                  dataToUse.right?.platTemp,
                  apiItem.right?.platTemp
                )
              ),
              pressure1: roundToTwoDecimals(
                getValidValue(
                  dataToUse.right?.pressure1,
                  apiItem.right?.pressure1
                )
              ),
              pressure2: roundToTwoDecimals(
                getValidValue(
                  dataToUse.right?.pressure2,
                  apiItem.right?.pressure2
                )
              ),
              cycleTime: roundToTwoDecimals(
                getValidValue(
                  dataToUse.right?.cycleTime,
                  apiItem.right?.cycleTime
                )
              ),
              code: dataToUse.right?.code ?? apiItem.right?.code,
            },
            // Cập nhật cycleTime tổng nếu có
            cycleTime: roundToTwoDecimals(
              getValidValue(dataToUse.cycleTime, apiItem.cycleTime)
            ),
          };
        }
        // Không có dữ liệu real-time, làm tròn API data
        return {
          ...apiItem,
          left: {
            ...apiItem.left,
            intTemp: roundToTwoDecimals(apiItem.left?.intTemp),
            platTemp: roundToTwoDecimals(apiItem.left?.platTemp),
            pressure1: roundToTwoDecimals(apiItem.left?.pressure1),
            pressure2: roundToTwoDecimals(apiItem.left?.pressure2),
            cycleTime: roundToTwoDecimals(apiItem.left?.cycleTime),
          },
          right: {
            ...apiItem.right,
            intTemp: roundToTwoDecimals(apiItem.right?.intTemp),
            platTemp: roundToTwoDecimals(apiItem.right?.platTemp),
            pressure1: roundToTwoDecimals(apiItem.right?.pressure1),
            pressure2: roundToTwoDecimals(apiItem.right?.pressure2),
            cycleTime: roundToTwoDecimals(apiItem.right?.cycleTime),
          },
          cycleTime: roundToTwoDecimals(apiItem.cycleTime),
        };
      });

      return mergedData.map(mapOverviewItemToRow);
    }

    // Chỉ có dữ liệu API
    if (baseData.length > 0) {
      return baseData.map(mapOverviewItemToRow);
    }

    return [];
  }, [realTimeData, data, lastSignalRData]);
  if (!workshopId) {
    return (
      <Box sx={{ px: 1, py: 2 }}>
        <Typography>Vui lòng chọn một workshop để xem dữ liệu.</Typography>
      </Box>
    );
  }
  if (isLoading) {
    return (
      <Stack direction="row" alignItems="center" gap={1} sx={{ px: 1, py: 2 }}>
        <CircularProgress size={18} />
        <Typography>Đang tải dữ liệu dashboard…</Typography>
      </Stack>
    );
  }
  if (error) {
    return (
      <Box sx={{ px: 1, py: 2 }}>
        <Typography color="error">Có lỗi khi tải dữ liệu.</Typography>
      </Box>
    );
  }

  // Truyền rows và realTimeData (đúng schema GridViewCards đang map)
  return <GridViewCards rows={rows} realTimeData={realTimeData} />;
}
