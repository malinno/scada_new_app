import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Typography,
  useMediaQuery,
  Card,
  CardContent,
  Divider,
  TablePagination,
  FormControlLabel,
  Checkbox,
  CircularProgress,
} from "@mui/material";
import { keyframes } from "@mui/system";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import TvIcon from "@mui/icons-material/Tv";
import WarningIcon from "@mui/icons-material/Warning";
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardApi, type DashboardOverviewItem } from "../../api";
import { mapOverviewItemToRow } from "./dashboardTransforms";
import { useDashboardSignalR } from "../../hooks";

// Animation cho hiệu ứng nháy nhiệt độ
const blinkAnimation = keyframes`
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0.3; }
`;

// Component để hiển thị giá trị nhiệt độ với hiệu ứng nháy
const BlinkingTemperature = ({ value }: { value: number }) => (
  <Box
    sx={{
      animation: `${blinkAnimation} 2s infinite`,
      fontWeight: 700,
    }}
  >
    {value}
  </Box>
);

interface TableViewProps {
  workshopId?: number;
}

export default function TableView({ workshopId }: TableViewProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(20);

  const handleTvClick = (ovenId: number) => {
    navigate(`/tv/${ovenId}?workshopId=${workshopId}`);
  };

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

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  // Transform API data to match the table structure
  // const transformedData = React.useMemo(() => {
  //     if (!dashboardData) return [];

  //     return dashboardData.map((item: DashboardOverviewItem) => ({
  //         id: item.id,
  //         oven: item.name,
  //         maHangTrai: item.left.code,
  //         nhietDoNoiApTrai: item.left.intTemp,
  //         nhietDoKhuonTrai: item.left.platTemp,
  //         apSuat1Trai: item.left.pressure1,
  //         apSuat2Trai: item.left.pressure2,
  //         maHangPhai: item.right.code,
  //         nhietDoNoiApPhai: item.right.intTemp,
  //         nhietDoKhuonPhai: item.right.platTemp,
  //         apSuat1Phai: item.right.pressure1,
  //         apSuat2Phai: item.right.pressure2,
  //         soCt: item.cycleTime,
  //         slMucTieu: item.target,
  //         slThucTe: item.actual,
  //         ok: item.ok,
  //         ng: item.ng,
  //         percent: item.progress,
  //     }));
  // }, [dashboardData]);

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

  const transformedData = React.useMemo(() => {
    // Bắt đầu với dữ liệu từ API làm base
    const baseData = dashboardData || [];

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
  }, [realTimeData, dashboardData, lastSignalRData]);

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height={400}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height={400}
      >
        <Typography color="error">Có lỗi xảy ra khi tải dữ liệu</Typography>
      </Box>
    );
  }

  if (!workshopId) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height={400}
      >
        <Typography>Vui lòng chọn một workshop để xem dữ liệu</Typography>
      </Box>
    );
  }

  const rows = transformedData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box
      sx={{
        mt: 2,
        borderRadius: 2,
        mx: { md: 1, xs: 2 },
        my: { md: 1, xs: 2 },
      }}
    >
      {isMobile ? (
        // ---------------- Mobile dạng Card ----------------
        <Box display="flex" flexDirection="column" gap={2}>
          {rows.map((row) => (
            <Card key={row.id} sx={{ borderRadius: 2, boxShadow: 3 }}>
              <CardContent>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={1}
                >
                  <Typography variant="h6" fontWeight="bold">
                    {row.oven}
                  </Typography>
                  <Box display="flex" gap={1}>
                    <IconButton
                      onClick={() => handleTvClick(row.id)}
                      size="small"
                      sx={{
                        color: "white",
                        backgroundColor: "#1677FF",
                        borderRadius: "3px",
                        width: 24,
                        height: 24,
                        "&:hover": { backgroundColor: "#125FCC" },
                        "& .MuiSvgIcon-root": { fontSize: 14 },
                      }}
                    >
                      <TvIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      sx={{
                        backgroundColor: "#C3C3C3",
                        borderRadius: "3px",
                        width: 24,
                        height: 24,
                        "&:hover": { backgroundColor: "#C3C3C3" },
                        "& .MuiSvgIcon-root": { fontSize: 14 },
                      }}
                    >
                      <WarningIcon />
                    </IconButton>
                  </Box>
                </Box>

                <Divider sx={{ mb: 1 }} />

                <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                  <b>Mã hàng Trái:</b> {row.maHangTrai}
                </Typography>
                <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                  <b>Mã hàng Phải:</b> {row.maHangPhai}
                </Typography>
                <Typography variant="body2">
                  <b>Số CT:</b> {row.soCt}
                </Typography>
                <Typography variant="body2">
                  <b>SL mục tiêu:</b> {row.slMucTieu} - <b>Thực tế:</b>{" "}
                  {row.slThucTe}
                </Typography>
                <Typography variant="body2">
                  <b>OK:</b> {row.ok} | <b>NG:</b> {row.ng}
                </Typography>

                <Box
                  mt={1}
                  p={1}
                  borderRadius={1}
                  textAlign="center"
                  sx={{
                    backgroundColor:
                      row.percent >= 80
                        ? "green"
                        : row.percent >= 60
                        ? "orange"
                        : "red",
                    color: "#fff",
                    fontWeight: "bold",
                  }}
                >
                  {row.percent}%
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : (
        // ---------------- Desktop dạng Table ----------------
        <>
          <TableContainer component={Paper} sx={{ height: 706 }}>
            <Table
              size="small"
              stickyHeader
              aria-label="sticky table"
              sx={{
                border: "1px solid rgba(224, 224, 224, 1)",
                tableLayout: "fixed",
                "& th, & td": {
                  border: "1px solid rgba(224, 224, 224, 1)",
                },
              }}
            >
              <TableHead sx={{ "& tr th": { backgroundColor: "#F0F0F0" } }}>
                <TableRow>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      width: 60,
                      textAlign: "center",
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                    }}
                  />
                  <TableCell
                    rowSpan={2}
                    sx={{
                      width: 50,
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                    }}
                  >
                    STT
                  </TableCell>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      width: 120,
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                    }}
                  >
                    Tên lò
                  </TableCell>
                  <TableCell
                    align="center"
                    colSpan={5}
                    sx={{
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                    }}
                  >
                    Trái
                  </TableCell>
                  <TableCell
                    align="center"
                    colSpan={5}
                    sx={{
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                    }}
                  >
                    Phải
                  </TableCell>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    Số CT
                  </TableCell>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    SL mục tiêu
                  </TableCell>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    SL thực tế
                  </TableCell>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                      width: 50,
                    }}
                  >
                    OK
                  </TableCell>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                      width: 50,
                    }}
                  >
                    NG
                  </TableCell>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      position: "sticky",
                      top: 0,
                      zIndex: 2,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    % HT
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 100,
                      maxWidth: 100,
                    }}
                  >
                    Mã hàng
                  </TableCell>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    Nhiệt độ nội áp
                  </TableCell>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    Nhiệt độ khuôn
                  </TableCell>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    Áp suất 1
                  </TableCell>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    Áp suất 2
                  </TableCell>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 100,
                      maxWidth: 100,
                    }}
                  >
                    Mã hàng
                  </TableCell>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    Nhiệt độ nội áp
                  </TableCell>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    Nhiệt độ khuôn
                  </TableCell>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    Áp suất 1
                  </TableCell>
                  <TableCell
                    sx={{
                      position: "sticky",
                      top: 39,
                      zIndex: 1,
                      background: "#fff",
                      width: 60,
                    }}
                  >
                    Áp suất 2
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row, index) => (
                  <TableRow key={row.id} hover>
                    <TableCell align="center">
                      <Box
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        gap={1}
                      >
                        <IconButton
                          onClick={() => handleTvClick(row.id)}
                          size="small"
                          sx={{
                            color: "white",
                            backgroundColor: "#1677FF",
                            borderRadius: "3px",
                            width: 24,
                            height: 24,
                            "&:hover": { backgroundColor: "#125FCC" },
                            "& .MuiSvgIcon-root": { fontSize: 14 },
                          }}
                        >
                          <TvIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          sx={{
                            backgroundColor: "#C3C3C3",
                            borderRadius: "3px",
                            width: 24,
                            height: 24,
                            "&:hover": { backgroundColor: "#C3C3C3" },
                            "& .MuiSvgIcon-root": { fontSize: 14 },
                          }}
                        >
                          <WarningIcon />
                        </IconButton>
                      </Box>
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {index + 1}
                    </TableCell>
                    <TableCell sx={{ textAlign: "left" }}>{row.oven}</TableCell>

                    <TableCell
                      sx={{
                        textAlign: "left",
                        maxWidth: 120,
                        wordBreak: "break-word",
                        whiteSpace: "normal",
                        lineHeight: 1.2,
                        padding: "8px 4px",
                      }}
                    >
                      {row.maHangPhai}
                    </TableCell>
                    <TableCell sx={{ fontSize: 14, textAlign: "right" }}>
                      <BlinkingTemperature value={row.nhietDoNoiApPhai} />
                    </TableCell>
                    <TableCell sx={{ fontSize: 14, textAlign: "right" }}>
                      <BlinkingTemperature value={row.nhietDoKhuonPhai} />
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {row.apSuat1Phai}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {row.apSuat2Phai}
                    </TableCell>

                    <TableCell
                      sx={{
                        textAlign: "left",
                        maxWidth: 120,
                        wordBreak: "break-word",
                        whiteSpace: "normal",
                        lineHeight: 1.2,
                        padding: "8px 4px",
                      }}
                    >
                      {row.maHangTrai}
                    </TableCell>
                    <TableCell sx={{ fontSize: 14, textAlign: "right" }}>
                      <BlinkingTemperature value={row.nhietDoNoiApTrai} />
                    </TableCell>
                    <TableCell sx={{ fontSize: 14, textAlign: "right" }}>
                      <BlinkingTemperature value={row.nhietDoKhuonTrai} />
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {row.apSuat1Trai}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {row.apSuat2Trai}
                    </TableCell>

                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {row.soCt}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {row.slMucTieu}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {row.slThucTe}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {row.ok}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 14, fontWeight: 700, textAlign: "right" }}
                    >
                      {row.ng}
                    </TableCell>
                    <TableCell
                      sx={{
                        backgroundColor:
                          row.percent >= 80
                            ? "green"
                            : row.percent >= 60
                            ? "orange"
                            : "red",
                        color: "#fff",
                        fontWeight: "bold",
                        textAlign: "center",
                      }}
                    >
                      {row.percent}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{ backgroundColor: "#F0F0F0", px: 2, py: 1, height: 30 }}
          >
            {/* Bên trái: checkbox filter */}
            <Box display="flex" gap={2}>
              <FormControlLabel
                control={<Checkbox size="small" />}
                label="KH HT ≥ 80%"
                sx={{ color: "#3C8618", fontSize: 13, fontWeigh: 400 }}
              />
              <FormControlLabel
                control={<Checkbox size="small" />}
                label="KH HT ≥ 60%"
                sx={{ color: "#FFA500", fontSize: 13, fontWeigh: 400 }}
              />
              <FormControlLabel
                control={<Checkbox size="small" />}
                label="KH HT ≥ 0%"
                sx={{ color: "#F00000", fontSize: 13, fontWeigh: 400 }}
              />
            </Box>

            {/* Bên phải: phân trang */}
            <TablePagination
              component="div"
              count={transformedData.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[20, 50, 100]}
            />
          </Box>
        </>
      )}
    </Box>
  );
}
