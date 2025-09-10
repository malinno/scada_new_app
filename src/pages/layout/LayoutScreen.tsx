import React from "react";
import {
  Box,
  Paper,
  Popover,
  Typography,
  CircularProgress,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import {
  DashboardApi,
  type LayoutItem,
  type DashboardOverviewItem,
} from "../../api";
import { useDashboardSignalR } from "../../hooks";

const LayoutScreen: React.FC = () => {
  const [anchorEl, setAnchorEl] = React.useState<SVGRectElement | null>(null);
  const [selectedMachine, setSelectedMachine] =
    React.useState<LayoutItem | null>(null);
  const [selectedOvenData, setSelectedOvenData] =
    React.useState<DashboardOverviewItem | null>(null);

  // State để lưu dữ liệu real-time cho tất cả ovens
  const [realTimeData, setRealTimeData] = React.useState<
    DashboardOverviewItem[]
  >([]);

  // Sử dụng SignalR để nhận dữ liệu real-time
  useDashboardSignalR({
    onDataUpdate: (newData) => {
      // Cập nhật dữ liệu real-time ngay lập tức
      setRealTimeData(newData);

      // Log chi tiết dữ liệu SignalR
      console.log("🔄 LayoutScreen - Dữ liệu SignalR nhận được:", {
        totalItems: newData.length,
        timestamp: new Date().toISOString(),
        data: newData.map((item) => ({
          id: item.id,
          name: item.name,
          left: {
            intTemp: item.left?.intTemp,
            platTemp: item.left?.platTemp,
            pressure1: item.left?.pressure1,
            pressure2: item.left?.pressure2,
            cycleTime: item.left?.cycleTime,
            code: item.left?.code,
          },
          right: {
            intTemp: item.right?.intTemp,
            platTemp: item.right?.platTemp,
            pressure1: item.right?.pressure1,
            pressure2: item.right?.pressure2,
            cycleTime: item.right?.cycleTime,
            code: item.right?.code,
          },
          cycleTime: item.cycleTime,
        })),
      });
    },

    onConnectionStatusChange: (connected) => {
      // Có thể hiển thị indicator trạng thái kết nối
      if (connected) {
        // Kết nối thành công - có thể hiển thị toast
        console.log("🟢 SignalR kết nối thành công cho LayoutScreen");
      } else {
        // Mất kết nối - có thể hiển thị warning
        console.log("🔴 SignalR mất kết nối cho LayoutScreen");
      }
    },
  });

  const handleOpen = async (
    event: React.MouseEvent<SVGRectElement, MouseEvent>,
    machine: LayoutItem
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedMachine(machine);

    try {
      // Call API getOverview để lấy data chi tiết của oven
      const ovenDataArray = await DashboardApi.getOverview(machine.id);
      // getOverview trả về array, lấy item đầu tiên
      const ovenData = ovenDataArray[0];
      setSelectedOvenData(ovenData);
    } catch (error) {
      console.error("Không thể lấy data oven:", error);
      setSelectedOvenData(null);
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedMachine(null);
    setSelectedOvenData(null);
  };

  const open = Boolean(anchorEl);

  // Lấy dữ liệu layout từ API
  const {
    data: layoutData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["layout"],
    queryFn: DashboardApi.getLayout,
  });

  // Tạo danh sách máy từ API data thay vì hardcode
  const machinesByWorkshop = React.useMemo(() => {
    if (!layoutData) return {};

    const grouped = layoutData.reduce((acc, item) => {
      if (!acc[item.workshopId]) {
        acc[item.workshopId] = [];
      }
      acc[item.workshopId].push(item);
      return acc;
    }, {} as Record<number, LayoutItem[]>);

    // Sắp xếp theo ovenNo để có thứ tự nhất quán
    Object.keys(grouped).forEach((workshopId) => {
      grouped[Number(workshopId)].sort((a, b) => {
        const aNum = parseInt(a.ovenNo.replace("OVEN", ""));
        const bNum = parseInt(b.ovenNo.replace("OVEN", ""));
        return aNum - bNum;
      });
    });

    return grouped;
  }, [layoutData]);

  // Lấy danh sách máy cho từng workshop
  const workshop1Machines = machinesByWorkshop[1] || [];
  const workshop2Machines = machinesByWorkshop[2] || [];
  const workshop3Machines = machinesByWorkshop[3] || [];
  const workshop4Machines = machinesByWorkshop[4] || [];

  const MACHINE_WIDTH = 56;
  const MACHINE_HEIGHT = 22;
  const MACHINE_GAP = 12;
  const RIGHT_BLOCK_X = 900;

  // Hàm để lấy dữ liệu real-time cho một oven cụ thể
  const getRealTimeOvenData = (
    ovenId: number
  ): DashboardOverviewItem | null => {
    return realTimeData.find((item) => item.id === ovenId) || null;
  };

  // Hàm để merge dữ liệu API với real-time data
  const mergeOvenData = (
    apiData: DashboardOverviewItem | null,
    realTimeData: DashboardOverviewItem | null
  ): DashboardOverviewItem | null => {
    if (!apiData) return realTimeData;
    if (!realTimeData) return apiData;

    // Hàm làm tròn số đến 2 chữ số thập phân
    const roundToTwoDecimals = (value: number | null | undefined): number => {
      if (value === null || value === undefined) return 0;
      return Math.round(value * 100) / 100;
    };

    // Merge dữ liệu: ưu tiên real-time, fallback về API data
    return {
      ...apiData,
      left: {
        ...apiData.left,
        intTemp: roundToTwoDecimals(
          realTimeData.left?.intTemp ?? apiData.left?.intTemp
        ),
        platTemp: roundToTwoDecimals(
          realTimeData.left?.platTemp ?? apiData.left?.platTemp
        ),
        pressure1: roundToTwoDecimals(
          realTimeData.left?.pressure1 ?? apiData.left?.pressure1
        ),
        pressure2: roundToTwoDecimals(
          realTimeData.left?.pressure2 ?? apiData.left?.pressure2
        ),
        cycleTime: roundToTwoDecimals(
          realTimeData.left?.cycleTime ?? apiData.left?.cycleTime
        ),
        code: realTimeData.left?.code ?? apiData.left?.code,
      },
      right: {
        ...apiData.right,
        intTemp: roundToTwoDecimals(
          realTimeData.right?.intTemp ?? apiData.right?.intTemp
        ),
        platTemp: roundToTwoDecimals(
          realTimeData.right?.platTemp ?? apiData.right?.platTemp
        ),
        pressure1: roundToTwoDecimals(
          realTimeData.right?.pressure1 ?? apiData.right?.pressure1
        ),
        pressure2: roundToTwoDecimals(
          realTimeData.right?.pressure2 ?? apiData.right?.pressure2
        ),
        cycleTime: roundToTwoDecimals(
          realTimeData.right?.cycleTime ?? apiData.right?.cycleTime
        ),
        code: realTimeData.right?.code ?? apiData.right?.code,
      },
      cycleTime: roundToTwoDecimals(
        realTimeData.cycleTime ?? apiData.cycleTime
      ),
    };
  };

  const renderMachine = (
    x: number,
    y: number,
    machine: LayoutItem,
    key: string
  ): React.ReactNode => {
    // Sử dụng trực tiếp data từ API
    const displayText = machine.ovenNo;
    const machineColor = machine.color;

    return (
      <g key={key}>
        <rect
          x={x}
          y={y}
          width={MACHINE_WIDTH}
          height={MACHINE_HEIGHT}
          rx={2}
          ry={2}
          fill="#fff"
          stroke={machineColor}
          onClick={(e) => handleOpen(e, machine)}
          style={{ cursor: "pointer" }}
        />
        <foreignObject
          x={x + 4}
          y={y + 4}
          width={MACHINE_WIDTH - 8}
          height={MACHINE_HEIGHT - 8}
          pointerEvents="none"
        >
          <div
            style={{
              fontSize: 9 as any,
              color: "#333",
              lineHeight: "10px",
              textAlign: "left",
              wordBreak: "break-word" as any,
              whiteSpace: "normal" as any,
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              height: "100%",
            }}
          >
            {displayText}
          </div>
        </foreignObject>
      </g>
    );
  };

  const renderRow = (
    startX: number,
    y: number,
    machines: LayoutItem[]
  ): React.ReactNode => {
    return (
      <g>
        {machines.map((machine, idx) =>
          renderMachine(
            startX + idx * (MACHINE_WIDTH + MACHINE_GAP),
            y,
            machine,
            `m-${y}-${machine.id}`
          )
        )}
      </g>
    );
  };

  // Dashed rounded bubble around a group
  const renderBubble = (x: number, y: number, w: number, h: number) => (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={14}
      ry={14}
      fill="none"
      stroke="#b5b5b5"
      strokeWidth={4}
      strokeDasharray="6 8"
    />
  );

  // removed old cloud builder

  // Loading state
  if (isLoading) {
    return (
      <Box sx={{ p: 2 }}>
        <Paper
          elevation={0}
          sx={{
            height: "calc(100vh - 180px)",
            border: "1px solid #e0e0e0",
            bgcolor: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress />
        </Paper>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ p: 2 }}>
        <Paper
          elevation={0}
          sx={{
            height: "calc(100vh - 180px)",
            border: "1px solid #e0e0e0",
            bgcolor: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography color="error">
            Không thể tải dữ liệu layout: {error.message}
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Paper
        elevation={0}
        sx={{
          height: "calc(100vh - 180px)",
          border: "1px solid #e0e0e0",
          bgcolor: "#fff",
          position: "relative",
        }}
      >
        <Box sx={{ width: "100%", height: "100%", overflow: "hidden" }}>
          <svg
            viewBox="0 0 1500 700"
            width="100%"
            style={{ height: "auto" }}
            preserveAspectRatio="xMidYMid meet"
          >
            {/* No global outer frame (removed by request) */}

            {/* Control room */}
            <rect
              x={1200}
              y={120}
              width={170}
              height={40}
              fill="#fff"
              stroke="#b5b5b5"
            />
            <text x={1210} y={146} fontWeight={700} fontSize={12} fill="#333">
              PHÒNG ĐIỀU HÀNH
            </text>

            {/* Top long bays and lines (containers removed by request) */}

            {/* Line labels */}
            <text x={1360} y={220} fill="#00b400" fontWeight={700}>
              LINE 1
            </text>
            <text x={1360} y={330} fill="#00b400" fontWeight={700}>
              LINE 2
            </text>
            <text x={1360} y={410} fill="#00b400" fontWeight={700}>
              LINE 3
            </text>
            <text x={1360} y={490} fill="#00b400" fontWeight={700}>
              LINE 4
            </text>

            {/* Blue rails */}
            {/* Blue rail constrained to left block border */}
            <line
              x1={10}
              y1={258}
              x2={6 + (11 * MACHINE_WIDTH + 10 * MACHINE_GAP + 40 - 12)}
              y2={258}
              stroke="#2f60ff"
              strokeWidth={2.5}
            />
            {/* Blue rail constrained to right block border */}
            <line
              x1={RIGHT_BLOCK_X - 90}
              y1={260}
              x2={
                RIGHT_BLOCK_X -
                50 +
                (12 * MACHINE_WIDTH + 11 * MACHINE_GAP + 28 - 12)
              }
              y2={260}
              stroke="#2f60ff"
              strokeWidth={3}
            />
            <line
              x1={10}
              y1={420}
              x2={1330}
              y2={420}
              stroke="#2f60ff"
              strokeWidth={3}
            />

            {/* No inner frame for LINE 3 */}

            {/* Rows - Sử dụng data từ API */}
            {workshop1Machines.length > 0 && (
              <>
                {/* Workshop 1 - LINE 1 */}
                {renderRow(
                  15,
                  206,
                  workshop1Machines.slice(
                    0,
                    Math.ceil(workshop1Machines.length / 2)
                  )
                )}
                {renderRow(
                  RIGHT_BLOCK_X - 90,
                  206,
                  workshop1Machines.slice(
                    Math.ceil(workshop1Machines.length / 2)
                  )
                )}
              </>
            )}

            {/* Workshop 2 - LINE 2 */}
            {workshop2Machines.length > 0 && (
              <>
                {renderRow(
                  15,
                  292,
                  workshop2Machines.slice(
                    0,
                    Math.ceil(workshop2Machines.length / 2)
                  )
                )}
                {renderRow(
                  RIGHT_BLOCK_X - 90,
                  292,
                  workshop2Machines.slice(
                    Math.ceil(workshop2Machines.length / 2)
                  )
                )}
              </>
            )}

            {/* Workshop 3 - LINE 3 */}
            {workshop3Machines.length > 0 &&
              renderRow(15, 372, workshop3Machines)}

            {/* Workshop 4 - LINE 4 */}
            {workshop4Machines.length > 0 &&
              renderRow(15, 452, workshop4Machines)}

            {/* Bubbles to match design */}
            {renderBubble(
              5,
              196,
              3 * MACHINE_WIDTH + 2 * MACHINE_GAP + 20,
              MACHINE_HEIGHT + 18
            )}
            {renderBubble(
              5,
              282,
              3 * MACHINE_WIDTH + 2 * MACHINE_GAP + 20,
              MACHINE_HEIGHT + 18
            )}

            {/* Single group border enclosing both left rows with blue rail as separator */}
            <rect
              x={6}
              y={184}
              width={11 * MACHINE_WIDTH + 10 * MACHINE_GAP + 40}
              height={292 + MACHINE_HEIGHT + 22 - 184}
              fill="none"
              stroke="#b5b5b5"
            />

            {/* Single group border enclosing both right rows */}
            <rect
              x={RIGHT_BLOCK_X - 100}
              y={184}
              width={
                Math.max(
                  6 * MACHINE_WIDTH + 5 * MACHINE_GAP,
                  12 * MACHINE_WIDTH + 11 * MACHINE_GAP
                ) + 40
              }
              height={292 + MACHINE_HEIGHT + 22 - 184}
              fill="none"
              stroke="#b5b5b5"
            />

            {/* Border gộp LINE 3 và LINE 4 */}
            <rect
              x={25 - 20}
              y={372 - 22}
              width={21 * MACHINE_WIDTH + 20 * MACHINE_GAP + 40}
              height={452 + MACHINE_HEIGHT + 22 - 350}
              fill="none"
              stroke="#b5b5b5"
              strokeWidth={1}
            />

            {/* No bottom inner frame */}
          </svg>
        </Box>

        <Popover
          open={open}
          anchorEl={anchorEl as any}
          onClose={handleClose}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          transformOrigin={{ vertical: "top", horizontal: "center" }}
          slotProps={{
            paper: { sx: { bgcolor: "#111", color: "#fff" } } as any,
          }}
        >
          <Box sx={{ p: 2, minWidth: 320 }}>
            {/* Header với 2 cột Trái và Phải */}
            <Box
              sx={{
                display: "flex",
                color: "#fff",
                mb: 1,
                fontWeight: 700,
                fontSize: 14,
                textAlign: "center",
              }}
            >
              <Box sx={{ flex: 1, textAlign: "center" }}>Trái</Box>
              <Box sx={{ flex: 1, textAlign: "center" }}>Phải</Box>
            </Box>

            {/* Bảng thông số */}
            <Box
              sx={{
                border: "1px solid #fff",
                borderRadius: 1,
                overflow: "hidden",
              }}
            >
              {/* Lấy dữ liệu real-time cho oven được chọn */}
              {(() => {
                const realTimeOvenData = selectedMachine
                  ? getRealTimeOvenData(selectedMachine.id)
                  : null;
                const mergedOvenData = mergeOvenData(
                  selectedOvenData,
                  realTimeOvenData
                );

                return (
                  <>
                    {/* Nồi áp (°C) */}
                    <Box
                      sx={{ display: "flex", borderBottom: "1px solid #fff" }}
                    >
                      <Box
                        sx={{
                          flex: 1,
                          p: 1,
                          borderRight: "1px solid #fff",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography fontSize={12}>Nồi áp (°C)</Typography>
                        <Typography fontSize={12} sx={{ fontWeight: 500 }}>
                          {(mergedOvenData?.left.intTemp || 190.0).toFixed(2)}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          flex: 1,
                          p: 1,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography fontSize={12}>Nồi áp (°C)</Typography>
                        <Typography fontSize={12} sx={{ fontWeight: 500 }}>
                          {(mergedOvenData?.right.intTemp || 190.0).toFixed(2)}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Khuôn (°C) */}
                    <Box
                      sx={{ display: "flex", borderBottom: "1px solid #fff" }}
                    >
                      <Box
                        sx={{
                          flex: 1,
                          p: 1,
                          borderRight: "1px solid #fff",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography fontSize={12}>Khuôn (°C)</Typography>
                        <Typography fontSize={12} sx={{ fontWeight: 500 }}>
                          {(mergedOvenData?.left.platTemp || 190.0).toFixed(2)}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          flex: 1,
                          p: 1,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography fontSize={12}>Khuôn (°C)</Typography>
                        <Typography fontSize={12} sx={{ fontWeight: 500 }}>
                          {(mergedOvenData?.right.platTemp || 190.0).toFixed(2)}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Áp suất 1 (MPa) */}
                    <Box
                      sx={{ display: "flex", borderBottom: "1px solid #fff" }}
                    >
                      <Box
                        sx={{
                          flex: 1,
                          p: 1,
                          borderRight: "1px solid #fff",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography fontSize={12}>Áp suất 1 (MPa)</Typography>
                        <Typography fontSize={12} sx={{ fontWeight: 500 }}>
                          {mergedOvenData?.left.pressure1
                            ? (mergedOvenData.left.pressure1 / 100).toFixed(2)
                            : "190.00"}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          flex: 1,
                          p: 1,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography fontSize={12}>Áp suất 1 (MPa)</Typography>
                        <Typography fontSize={12} sx={{ fontWeight: 500 }}>
                          {mergedOvenData?.right.pressure1
                            ? (mergedOvenData.right.pressure1 / 100).toFixed(2)
                            : "190.00"}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Áp suất 2 (MPa) */}
                    <Box sx={{ display: "flex" }}>
                      <Box
                        sx={{
                          flex: 1,
                          p: 1,
                          borderRight: "1px solid #fff",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography fontSize={12}>Áp suất 2 (MPa)</Typography>
                        <Typography fontSize={12} sx={{ fontWeight: 500 }}>
                          {mergedOvenData?.left.pressure2
                            ? (mergedOvenData.left.pressure2 / 100).toFixed(2)
                            : "190.00"}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          flex: 1,
                          p: 1,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography fontSize={12}>Áp suất 2 (MPa)</Typography>
                        <Typography fontSize={12} sx={{ fontWeight: 500 }}>
                          {mergedOvenData?.right.pressure2
                            ? (mergedOvenData.right.pressure2 / 100).toFixed(2)
                            : "190.00"}
                        </Typography>
                      </Box>
                    </Box>
                  </>
                );
              })()}
            </Box>
          </Box>
        </Popover>
      </Paper>
    </Box>
  );
};

export default LayoutScreen;
