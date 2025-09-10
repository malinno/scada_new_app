import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import {
  Box,
  Typography,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import type { OvenData } from "../../../types/OvenData";
import { DashboardApi } from "../../../api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import dayjs from "dayjs";

/** -------- StableContainer: thay cho ResponsiveContainer -------- */
type Size = { width: number; height: number };
function StableContainer({
  children,
  height,
  minDelta = 2, // chỉ cập nhật khi thay đổi > 2px
  throttleMs = 250, // tối đa 1 lần / 250ms
  style,
}: {
  children: (sz: Size) => React.ReactNode;
  height: number;
  minDelta?: number;
  throttleMs?: number;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<Size>({ width: 0, height });
  const lastApplyRef = useRef<number>(0);
  const pendingRef = useRef<Size | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0].contentRect;
      const next = { width: Math.floor(cr.width), height };
      const delta = Math.abs(next.width - size.width);
      if (delta < minDelta && size.height === height) return;
      pendingRef.current = next;
      const now = Date.now();
      if (now - lastApplyRef.current >= throttleMs) {
        lastApplyRef.current = now;
        setSize(pendingRef.current!);
        pendingRef.current = null;
      } else {
        const delay = throttleMs - (now - lastApplyRef.current);
        window.setTimeout(() => {
          if (pendingRef.current) {
            lastApplyRef.current = Date.now();
            setSize(pendingRef.current);
            pendingRef.current = null;
          }
        }, delay);
      }
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height, minDelta, throttleMs, size.width, size.height]);

  return (
    <div ref={ref} style={{ width: "100%", height, ...style }}>
      {size.width > 0 ? children(size) : null}
    </div>
  );
}
/** ---------------------------------------------------------------- */

interface TemperaturePressureChartProps {
  ovenData: OvenData;
  realTimeData?: {
    id: number;
    time: string;
    left: {
      intTemp: number;
      platTemp: number;
      pressure1: number | null;
      pressure2: number | null;
    };
    right: {
      intTemp: number;
      platTemp: number;
      pressure1: number | null;
      pressure2: number | null;
    };
  };
}

export default function TemperaturePressureChart({
  ovenData,
  realTimeData,
}: TemperaturePressureChartProps) {
  const [selectedSide, setSelectedSide] = React.useState<"left" | "right">(
    "left"
  );
  const [selectedSeries, setSelectedSeries] = React.useState({
    noiAp: true,
    khuon: false,
    apSuat1: true,
    apSuat2: true,
  });
  const [selectedRange, setSelectedRange] = React.useState<number>(15);
  const [trendData, setTrendData] = useState<{
    left: ChartDataPoint[];
    right: ChartDataPoint[];
  }>({
    left: [],
    right: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ref để lưu thời gian cố định cho real-time data
  const realTimeTimestampRef = useRef<string>("");

  // Các giá trị range hợp lệ
  const validRanges = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60];

  // Interface cho dữ liệu chart
  interface ChartDataPoint {
    ts: number; // timestamp đầu phút (ms) — dùng cho scale/time
    time: string; // "HH:mm" — hiển thị
    noiAp: number;
    khuon: number;
    apSuat1: number;
    apSuat2: number;
  }

  // Domain X động theo dữ liệu
  const domainRef = useRef<[number, number]>([0, 0]); // [startMs, endMs]

  // Cập nhật domainRef theo dữ liệu thực tế
  const updateDomain = useCallback(
    (data: ChartDataPoint[]) => {
      if (data.length === 0) {
        const now = Date.now();
        domainRef.current = [now - selectedRange * 60 * 1000, now];
        return;
      }

      const timestamps = data.map((d) => d.ts);
      const minTs = Math.min(...timestamps);
      const maxTs = Math.max(...timestamps);

      // Thêm padding 15% ở mỗi bên để đẹp hơn
      const padding = (maxTs - minTs) * 0.15;
      domainRef.current = [minTs - padding, maxTs + padding];
    },
    [selectedRange]
  );

  // Fetch API data
  useEffect(() => {
    let alive = true;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await DashboardApi.getOvenTrend(
          ovenData?.id!,
          selectedRange
        );

        if (!alive) return;

        // Xử lý response giống OvenChart
        const actualData = Array.isArray(response)
          ? response
          : (response as any)?.data;

        if (!actualData || !Array.isArray(actualData)) {
          setTrendData({ left: [], right: [] });
          return;
        }

        const leftData: ChartDataPoint[] = actualData.map((item: any) => ({
          ts: dayjs(item.dateChanged).valueOf(),
          time: dayjs(item.dateChanged).format("HH:mm"),
          noiAp: item.left.intTemp,
          khuon: item.left.platTemp,
          apSuat1: (item.left.pressure1 ?? 0) / 100,
          apSuat2: (item.left.pressure2 ?? 0) / 100,
        }));

        const rightData: ChartDataPoint[] = actualData.map((item: any) => ({
          ts: dayjs(item.dateChanged).valueOf(),
          time: dayjs(item.dateChanged).format("HH:mm"),
          noiAp: item.right.intTemp,
          khuon: item.right.platTemp,
          apSuat1: (item.right.pressure1 ?? 0) / 100,
          apSuat2: (item.right.pressure2 ?? 0) / 100,
        }));

        setTrendData({ left: leftData, right: rightData });
      } catch (err: any) {
        if (!alive) return;
        setError(err?.message ?? "Không thể tải dữ liệu");
        setTrendData({ left: [], right: [] });
      } finally {
        if (alive) {
          setIsLoading(false);
        }
      }
    };

    if (ovenData?.id) {
      fetchData();
    }

    return () => {
      alive = false;
    };
  }, [ovenData?.id, selectedRange]);

  // Reset thời gian real-time khi chuyển side hoặc range
  useEffect(() => {
    realTimeTimestampRef.current = "";
  }, [selectedSide, selectedRange]);

  const toggleSeries = (series: keyof typeof selectedSeries) => {
    setSelectedSeries((prev) => ({ ...prev, [series]: !prev[series] }));
  };

  const CHART_HEIGHT = 350;

  // Tạo chart data cho Recharts với deduplication
  const chartData = useMemo<ChartDataPoint[]>(() => {
    // Lấy data theo side được chọn
    const sideData = selectedSide === "left" ? trendData.left : trendData.right;

    if (!sideData || !Array.isArray(sideData) || sideData.length === 0) {
      return [];
    }

    // Dedup theo phút
    const grouped = sideData.reduce((acc, p) => {
      const minuteTs = dayjs(p.ts).startOf("minute").valueOf();
      if (!acc[minuteTs]) acc[minuteTs] = [];
      acc[minuteTs].push(p);
      return acc;
    }, {} as Record<number, ChartDataPoint[]>);

    const out = Object.entries(grouped).map(([k, points]) => {
      const ts = Number(k);
      const avg = (sel: (x: ChartDataPoint) => number) =>
        points.reduce((s, x) => s + sel(x), 0) / points.length;

      return {
        ts,
        time: dayjs(ts).format("HH:mm"),
        noiAp: Math.round(avg((x) => x.noiAp) * 100) / 100,
        khuon: Math.round(avg((x) => x.khuon) * 100) / 100,
        apSuat1: Math.round(avg((x) => x.apSuat1) * 100) / 100,
        apSuat2: Math.round(avg((x) => x.apSuat2) * 100) / 100,
      };
    });

    out.sort((a, b) => a.ts - b.ts);
    return out;
  }, [trendData, selectedSide]);

  // Cập nhật domain khi chartData thay đổi
  useEffect(() => {
    updateDomain(chartData);
  }, [chartData, updateDomain]);

  // Kiểm tra có data để hiển thị chart không
  const hasData = chartData.length > 0;

  return (
    <Box sx={{ width: "100%", height: "100%", bgcolor: "#fff" }}>
      {/* Chart Area */}
      <Box sx={{ p: 2, height: "calc(100% - 60px)" }}>
        {/* Chart Title */}
        <Typography
          variant="h5"
          sx={{
            textAlign: "center",
            fontWeight: "bold",
            color: "#000",
            fontSize: "18px",
            mb: 2,
          }}
        >
          BIỂU ĐỒ NHIỆT ĐỘ, ÁP SUẤT -{" "}
          {selectedSide === "left" ? "TRÁI" : "PHẢI"}
        </Typography>

        {/* Controls Row */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          {/* Left Controls */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {/* Time Range Dropdown */}
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Thời gian</InputLabel>
              <Select
                value={selectedRange}
                onChange={(e) => setSelectedRange(Number(e.target.value))}
                label="Thời gian"
              >
                {validRanges.map((range) => (
                  <MenuItem key={range} value={range}>
                    {range} phút
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Right Controls */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {/* Side Selection Buttons */}
            <Box sx={{ display: "flex", gap: 1 }}>
              <Box
                onClick={() => setSelectedSide("left")}
                sx={{
                  bgcolor: selectedSide === "left" ? "#1677FF" : "#e0e0e0",
                  color: selectedSide === "left" ? "#fff" : "#666",
                  border: "1px solid #ccc",
                  px: 2,
                  py: 1,
                  borderRadius: 1,
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "bold",
                  "&:hover": {
                    bgcolor: selectedSide === "left" ? "#156fe0" : "#d0d0d0",
                  },
                }}
              >
                Trái
              </Box>
              <Box
                onClick={() => setSelectedSide("right")}
                sx={{
                  bgcolor: selectedSide === "right" ? "#1677FF" : "#e0e0e0",
                  color: selectedSide === "right" ? "#fff" : "#666",
                  border: "1px solid #ccc",
                  px: 2,
                  py: 1,
                  borderRadius: 1,
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "bold",
                  "&:hover": {
                    bgcolor: selectedSide === "right" ? "#156fe0" : "#d0d0d0",
                  },
                }}
              >
                Phải
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Loading State */}
        {isLoading && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "calc(100% - 120px)",
            }}
          >
            <CircularProgress />
          </Box>
        )}

        {/* Error State */}
        {error && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "calc(100% - 120px)",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Typography variant="h6" color="error">
              Lỗi khi tải dữ liệu
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {error}
            </Typography>
          </Box>
        )}

        {/* Chart Container */}
        {!isLoading && !error && hasData ? (
          <Box
            sx={{
              width: "100%",
              height: "calc(100% - 80px)",
              position: "relative",
            }}
          >
            <StableContainer
              height={CHART_HEIGHT}
              minDelta={2}
              throttleMs={250}
              style={{ minWidth: 0, overflow: "hidden" }}
            >
              {({ width, height }) => (
                <LineChart
                  width={width}
                  height={height}
                  data={chartData}
                  margin={{ top: 10 }}
                >
                  <CartesianGrid
                    strokeDasharray="1 1"
                    stroke="#e0e0e0"
                    horizontal
                    vertical={false}
                  />

                  {/* X Axis — domain động theo dữ liệu */}
                  <XAxis
                    dataKey="ts"
                    type="number"
                    domain={domainRef.current}
                    scale="time"
                    tickFormatter={(v) => dayjs(v).format("HH:mm")}
                    axisLine
                    tickLine
                    tick={{ fontSize: 10, fill: "#000000" }}
                    height={30}
                    allowDataOverflow={false}
                    minTickGap={20}
                    interval="preserveStartEnd"
                  />

                  {/* Y Axis Left - Nhiệt độ */}
                  <YAxis
                    yAxisId="temp"
                    orientation="left"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#000000" }}
                    domain={[0, 240]}
                    ticks={[0, 40, 80, 120, 160, 200, 240]}
                    label={{
                      value: "Nhiệt độ (°C)",
                      angle: -90,
                      position: "insideLeft",
                      style: {
                        textAnchor: "middle",
                        fill: "#d32f2f",
                        fontSize: "14px",
                        fontWeight: 600,
                      },
                    }}
                  />

                  {/* Y Axis Right - Áp suất */}
                  <YAxis
                    yAxisId="pressure"
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#000000" }}
                    domain={[0, 1.8]}
                    ticks={[0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8]}
                    label={{
                      value: "Áp suất (MPa)",
                      angle: 90,
                      position: "insideRight",
                      style: {
                        textAnchor: "middle",
                        fill: "#d32f2f",
                        fontSize: "14px",
                        fontWeight: 600,
                      },
                    }}
                  />

                  <Tooltip
                    formatter={(value: any, name: string) => [value, name]}
                    labelFormatter={(label) =>
                      dayjs(label as number).format("HH:mm")
                    }
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                      fontSize: "12px",
                    }}
                    isAnimationActive={false}
                    wrapperStyle={{ pointerEvents: "none" }}
                  />

                  {/* Đường tham chiếu ngang ổn định */}
                  {[40, 80, 120, 160, 200].map((y) => (
                    <ReferenceLine
                      key={`hline-${y}`}
                      y={y}
                      yAxisId="temp"
                      stroke="#d0d0d0"
                      strokeDasharray="2 4"
                    />
                  ))}

                  {/* Lines */}
                  <Line
                    yAxisId="temp"
                    type="monotone"
                    dataKey="noiAp"
                    stroke="#ffc107"
                    strokeWidth={2}
                    dot={false}
                    name="Nội áp"
                    connectNulls={false}
                    isAnimationActive={false}
                    hide={!selectedSeries.noiAp}
                  />
                  <Line
                    yAxisId="temp"
                    type="monotone"
                    dataKey="khuon"
                    stroke="#4caf50"
                    strokeWidth={2}
                    dot={false}
                    name="Khuôn"
                    connectNulls={false}
                    isAnimationActive={false}
                    hide={!selectedSeries.khuon}
                  />
                  <Line
                    yAxisId="pressure"
                    type="monotone"
                    dataKey="apSuat1"
                    stroke="#2196f3"
                    strokeWidth={2}
                    dot={false}
                    name="Áp suất 1"
                    connectNulls={false}
                    isAnimationActive={false}
                    hide={!selectedSeries.apSuat1}
                  />
                  <Line
                    yAxisId="pressure"
                    type="monotone"
                    dataKey="apSuat2"
                    stroke="#9c27b0"
                    strokeWidth={2}
                    dot={false}
                    name="Áp suất 2"
                    connectNulls={false}
                    isAnimationActive={false}
                    hide={!selectedSeries.apSuat2}
                  />
                </LineChart>
              )}
            </StableContainer>
          </Box>
        ) : !isLoading && !error ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "calc(100% - 80px)",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Typography variant="h6" color="text.secondary">
              Không có dữ liệu để hiển thị
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Vui lòng chọn khoảng thời gian khác hoặc thử lại sau
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "calc(100% - 80px)",
            }}
          >
            <CircularProgress />
          </Box>
        )}

        {/* Legend Controls - Di chuyển xuống dưới */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            gap: 1.5,
            flexWrap: "nowrap",
            mt: 1,
            alignItems: "center",
            "& *": { minWidth: 0 },
          }}
        >
          <Box
            onClick={() => toggleSeries("noiAp")}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              cursor: "pointer",
              px: 1,
              py: 0.5,
              borderRadius: 1,
              bgcolor: selectedSeries.noiAp ? "#fff3cd" : "transparent",
              "&:hover": { bgcolor: "#fff3cd" },
            }}
          >
            <Box
              sx={{
                width: 12,
                height: 12,
                bgcolor: selectedSeries.noiAp ? "#ffc107" : "#d0d0d0",
                borderRadius: 0.5,
              }}
            />
            <Typography
              sx={{
                fontSize: "11px",
                color: selectedSeries.noiAp ? "#ffc107" : "#666",
                fontWeight: 500,
              }}
            >
              Nội áp
            </Typography>
          </Box>

          <Box
            onClick={() => toggleSeries("khuon")}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              cursor: "pointer",
              px: 1,
              py: 0.5,
              borderRadius: 1,
              bgcolor: selectedSeries.khuon ? "#e8f5e8" : "transparent",
              "&:hover": { bgcolor: "#e8f5e8" },
            }}
          >
            <Box
              sx={{
                width: 12,
                height: 12,
                bgcolor: selectedSeries.khuon ? "#4caf50" : "#d0d0d0",
                borderRadius: 0.5,
              }}
            />
            <Typography
              sx={{
                fontSize: "11px",
                color: selectedSeries.khuon ? "#4caf50" : "#666",
                fontWeight: 500,
              }}
            >
              Khuôn
            </Typography>
          </Box>

          <Box
            onClick={() => toggleSeries("apSuat1")}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              cursor: "pointer",
              px: 1,
              py: 0.5,
              borderRadius: 1,
              bgcolor: selectedSeries.apSuat1 ? "#e3f2fd" : "transparent",
              "&:hover": { bgcolor: "#e3f2fd" },
            }}
          >
            <Box
              sx={{
                width: 12,
                height: 12,
                bgcolor: selectedSeries.apSuat1 ? "#2196f3" : "#d0d0d0",
                borderRadius: 0.5,
              }}
            />
            <Typography
              sx={{
                fontSize: "11px",
                color: selectedSeries.apSuat1 ? "#2196f3" : "#666",
                fontWeight: 500,
              }}
            >
              Áp suất 1
            </Typography>
          </Box>

          <Box
            onClick={() => toggleSeries("apSuat2")}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              cursor: "pointer",
              px: 1,
              py: 0.5,
              borderRadius: 1,
              bgcolor: selectedSeries.apSuat2 ? "#f3e5f5" : "transparent",
              "&:hover": { bgcolor: "#f3e5f5" },
            }}
          >
            <Box
              sx={{
                width: 12,
                height: 12,
                bgcolor: selectedSeries.apSuat2 ? "#9c27b0" : "#d0d0d0",
                borderRadius: 0.5,
              }}
            />
            <Typography
              sx={{
                fontSize: "11px",
                color: selectedSeries.apSuat2 ? "#9c27b0" : "#666",
                fontWeight: 500,
              }}
            >
              Áp suất 2
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
