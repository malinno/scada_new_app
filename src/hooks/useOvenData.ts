import React from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardApi, type DashboardOverviewItem } from "../api";

export function useOvenData(workshopId?: number, ovenId?: number) {
  const {
    data: dashboardData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["dashboard-overview", workshopId],
    queryFn: () =>
      workshopId ? DashboardApi.getOverview(workshopId) : Promise.resolve([]),
    enabled: !!workshopId,
  });

  // Tìm oven cụ thể từ dashboard data
  const ovenData = React.useMemo(() => {
    if (!dashboardData || !ovenId) return null;
    const found = dashboardData.find((item) => item.id === ovenId) || null;

    return found;
  }, [dashboardData, ovenId]);

  return {
    ovenData,
    isLoading,
    error,
    allOvens: dashboardData || [],
  };
}
