const config = {
  apiBaseUrl:
    import.meta.env.VITE_API_BASE_URL || "http://192.168.2.31:5655/api/v1",
  appName: "Scanda",
  // Tạo SignalR hub URL từ API base URL (bỏ /api/v1)
  // Chỉ bật SignalR khi cần thiết để tránh lỗi CORS
  signalRHubUrl:
    import.meta.env.VITE_ENABLE_SIGNALR !== "false"
      ? "http://192.168.2.31:5655/dashboardHub"
      : null,
  // Tùy chọn để tắt negotiate nếu backend không hỗ trợ
  signalRSkipNegotiation:
    import.meta.env.VITE_SIGNALR_SKIP_NEGOTIATION === "true",
};

export default config;
