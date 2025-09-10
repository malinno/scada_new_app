import React from "react";
import { Box } from "@mui/material";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Outlet } from "react-router-dom";
import AppBreadcrumbs from "../common/AppBreadcrumbs";
import AlertMessage from "../common/AlertMessage";
import { useAlertMessage } from "../../hooks/useAlertMessage";

const MainLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const alertMessage = useAlertMessage();

  return (
    <Box
      sx={{
        display: "flex",
        height: "calc(100vh - 64px)",
        bgcolor: "#fafbfc",
        marginTop: "64px",
        overflow: "hidden",
      }}
    >
      <Sidebar open={sidebarOpen} />
      <Header
        isSidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <AppBreadcrumbs />
        <Box component="main" sx={{ flex: 1, mt: 0, p: 0 }}>
          <Outlet />
        </Box>
      </Box>

      {/* Alert Message từ SignalR */}
      <AlertMessage
        open={alertMessage.open}
        onClose={alertMessage.onClose}
        message={alertMessage.message}
        severity={alertMessage.severity}
        autoHideDuration={alertMessage.autoHideDuration}
      />
    </Box>
  );
};

export default MainLayout;
