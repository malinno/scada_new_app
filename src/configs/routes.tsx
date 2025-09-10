import type { RouteObject } from "react-router-dom";
import DashboardScreen from "../pages/dashboard/DashboardScreen";
import TvScreen from "../pages/dashboard/TvScreen";
import TvView from "../components/Dashboard/TvView";
import LoginScreen from "../pages/auth/LoginScreen";
import PrivateRoute from "../routes/PrivateRoute";
import { menuConfig } from "./menu";
import React from "react";
import MainLayout from "../components/layout/MainLayout";
import AndonScreen from "../pages/andon/AndonScreen";
import AlertConditionScreen from "../pages/alerts/AlertConditionScreen";
import AlertSettingScreen from "../pages/alerts/AlertSettingScreen";
import FurnaceScreen from "../pages/catalog/FurnaceScreen";
import LightScreen from "../pages/catalog/LightScreen";
import OperationParametersReportScreen from "../pages/reports/OperationParametersReportScreen";
import StatusByDayReportScreen from "../pages/reports/StatusByDayReportScreen";
import StatusByMonthReportScreen from "../pages/reports/StatusByMonthReportScreen";
import OverallEfficiencyReportScreen from "../pages/reports/OverallEfficiencyReportScreen";
import ReportLogScreen from "../pages/reports/ReportLogScreen";
import SystemActivityLogScreen from "../pages/reports/SystemActivityLogScreen";
import MonthlyProductionReportScreen from "../pages/reports/MonthlyProductionReportScreen";
import WorkerProductionReportScreen from "../pages/reports/WorkerProductionReportScreen";
import MachineActivityReportScreen from "../pages/reports/MachineActivityReportScreen";
import MachineStatusReportScreen from "../pages/reports/MachineStatusReportScreen";
import TireCodeReportScreen from "../pages/reports/TireCodeReportScreen";
import LayoutScreen from "../pages/layout/LayoutScreen";

function componentForPath(path: string): React.ReactElement | null {
  switch (path) {
    case "/":
      return <DashboardScreen />;
    case "/andon":
      return <AndonScreen />;
    case "/alert-condition":
      return <AlertConditionScreen />;
    case "/alert-setting":
      return <AlertSettingScreen />;
    case "/furnace":
      return <FurnaceScreen />;
    case "/light":
      return <LightScreen />;
    case "/report-1":
      return <OperationParametersReportScreen />;
    case "/report-2":
      return <StatusByDayReportScreen />;
    case "/report-3":
      return <StatusByMonthReportScreen />;
    case "/report-4":
      return <OverallEfficiencyReportScreen />;
    case "/report-5":
      return <ReportLogScreen />;
    case "/report-6":
      return <SystemActivityLogScreen />;
    case "/report-7":
      return <MonthlyProductionReportScreen />;
    case "/report-8":
      return <WorkerProductionReportScreen />;
    case "/report-9":
      return <MachineActivityReportScreen />;
    case "/report-10":
      return <MachineStatusReportScreen />;
    case "/report-11":
      return <TireCodeReportScreen />;
    case "/layout":
      return <LayoutScreen />;
    default:
      return null;
  }
}

function deriveMenuChildren(): RouteObject[] {
  const children: RouteObject[] = [];

  const processMenuItem = (item: any) => {
    // If the item itself has a path, register it as a route
    if (item.path) {
      if (item.path === "/") {
        children.push({ index: true, element: <DashboardScreen /> });
      } else {
        const el = componentForPath(item.path);
        if (el) {
          children.push({ path: item.path.replace(/^\//, ""), element: el });
        }
      }
    }

    // Process children recursively
    if (item.children && item.children.length > 0) {
      item.children.forEach((child: any) => processMenuItem(child));
    }
  };

  menuConfig.forEach((group) => {
    processMenuItem(group);
  });

  if (!children.some((c) => (c as any).index)) {
    children.unshift({ index: true, element: <DashboardScreen /> });
  }

  // Add child routes for warning and TV screens
  children.push({ path: "tv", element: <TvScreen /> });
  children.push({ path: "tv/:ovenId", element: <TvView /> });

  return children;
}

export const routes: RouteObject[] = [
  { path: "/login", element: <LoginScreen /> },
  {
    path: "/",
    element: (
      <PrivateRoute>
        <MainLayout />
      </PrivateRoute>
    ),
    children: deriveMenuChildren(),
  },
];
