import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  FormControlLabel,
  Checkbox,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";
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
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DashboardApi } from "../../api";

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

export interface OvenChartProps {
  title: string;
  /** ID lấy từ response của API getOverview */
  ovenId: number;
  /** Dữ liệu real-time từ SignalR (optional) */
  realTimeData?: SignalRData;
}

const DURATIONS = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60] as const;
const REF_Y = [40, 80, 120, 160, 200]; // hằng số, không tạo mảng mới mỗi render
const FLUSH_MS = 250; // buffer & flush 4 lần/giây

// Interface cho dữ liệu từ API
interface OvenDataPoint {
  intTemp: number; // Nhiệt độ nội áp
  platTemp: number; // Nhiệt độ khuôn
  pressure1: number; // Áp suất 1
  pressure2: number; // Áp suất 2
}

interface ChartDataPoint {
  ts: number; // timestamp đầu phút (ms) — dùng cho scale/time
  time: string; // "HH:mm" — hiển thị
  noiAp: number;
  khuon: number;
  apSuat1: number;
  apSuat2: number;
}

interface ApiResponse {
  id: number;
  data: Array<{
    dateChanged: string;
    left: OvenDataPoint;
    right: OvenDataPoint;
  }>;
}

interface SignalRData {
  id: number;
  time: string;
  left: {
    intTemp: number;
    platTemp: number;
    pressure1: number | null;
    pressure2: number | null;
    cycleTime?: number | null;
    code?: string | null;
  };
  right: {
    intTemp: number;
    platTemp: number;
    pressure1: number | null;
    pressure2: number | null;
    cycleTime?: number | null;
    code?: string | null;
  };
}

type TrendRawPoint = {
  ts: number; // ts gốc theo giây
  time: string; // "HH:mm"
  noiAp: number;
  khuon: number;
  apSuat1: number;
  apSuat2: number;
};
type TrendResponse = ApiResponse;

function OvenChart({ ovenId, realTimeData }: OvenChartProps) {
  const [activeTab, setActiveTab] = useState(0); // 0=Trái, 1=Phải
  const [rangeMinutes, setRangeMinutes] = useState<number>(15);
  const [chartToUse, setChartToUse] = useState<ChartDataPoint[]>([]);

  // Dữ liệu raw (tách trái/phải)
  const [trend, setTrend] = useState<{
    left: TrendRawPoint[];
    right: TrendRawPoint[];
  }>({
    left: [],
    right: [],
  });
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // Snapshot API để merge
  const [datas, setDatas] = useState<ApiResponse[]>([]);
  const datasRef = useRef<ApiResponse[]>([]);
  useEffect(() => {
    datasRef.current = datas;
  }, [datas]);

  // Buffer SignalR
  const pendingRef = useRef<SignalRData[]>([]);
  const flushTimerRef = useRef<number | null>(null);

  // Chống trùng + guard theo phút
  const lastProcessedSignalRRef = useRef<string>("");
  const lastMinuteRef = useRef<string>(""); // "YYYY-MM-DD HH:mm"

  // Domain X động theo dữ liệu
  const domainRef = useRef<[number, number]>([0, 0]); // [startMs, endMs]

  const CHART_HEIGHT = 240;

  // MERGE API + SignalR (sliding window)
  const mergeApiAndSignalRData = useCallback(
    (apiResponse: ApiResponse, s: SignalRData) => {
      if (apiResponse.id !== s.id) return apiResponse;

      const newSignalRData = {
        dateChanged: s.time,
        left: {
          intTemp: s.left.intTemp ?? 0,
          platTemp: s.left.platTemp ?? 0,
          pressure1: s.left.pressure1 ?? 0,
          pressure2: s.left.pressure2 ?? 0,
          cycleTime: s.left.cycleTime ?? 0,
          code: s.left.code ?? "",
        },
        right: {
          intTemp: s.right.intTemp ?? 0,
          platTemp: s.right.platTemp ?? 0,
          pressure1: s.right.pressure1 ?? 0,
          pressure2: s.right.pressure2 ?? 0,
          cycleTime: s.right.cycleTime ?? 0,
          code: s.right.code ?? "",
        },
      };

      const maxDataPoints = rangeMinutes * 60; // 1 điểm/giây
      let newDataArray = [...apiResponse.data, newSignalRData];
      if (newDataArray.length > maxDataPoints) {
        newDataArray = newDataArray.slice(-maxDataPoints);
      }
      return { ...apiResponse, data: newDataArray };
    },
    [rangeMinutes]
  );

  // Cập nhật domainRef theo dữ liệu thực tế
  const updateDomain = useCallback(
    (data: ChartDataPoint[]) => {
      if (data.length === 0) {
        const now = Date.now();
        domainRef.current = [now - rangeMinutes * 60 * 1000, now];
        return;
      }

      const timestamps = data.map((d) => d.ts);
      const minTs = Math.min(...timestamps);
      const maxTs = Math.max(...timestamps);

      // Thêm padding 15% ở mỗi bên để đẹp hơn
      const padding = (maxTs - minTs) * 0.15;
      domainRef.current = [minTs - padding, maxTs + padding];
    },
    [rangeMinutes]
  );

  // Fetch API khi ovenId hoặc rangeMinutes đổi
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setErrMsg(null);
        const res = (await DashboardApi.getOvenTrend(
          ovenId,
          rangeMinutes
        )) as unknown as TrendResponse;

        if (!alive) return;

        setDatas((prev) => {
          const arr = [...prev];
          const idx = arr.findIndex((x) => x.id === ovenId);
          if (idx >= 0) arr[idx] = res;
          else arr.push(res);
          return arr;
        });

        const mapSide = (side: "left" | "right") =>
          res.data.map((item) => ({
            ts: dayjs(item.dateChanged).valueOf(),
            time: dayjs(item.dateChanged).format("HH:mm"),
            noiAp: item[side].intTemp,
            khuon: item[side].platTemp,
            apSuat1: (item[side].pressure1 ?? 0) / 100,
            apSuat2: (item[side].pressure2 ?? 0) / 100,
          }));

        setTrend({ left: mapSide("left"), right: mapSide("right") });

        const lastTsMs = res.data.length
          ? dayjs(res.data[res.data.length - 1].dateChanged).valueOf()
          : Date.now();
        lastMinuteRef.current = dayjs(lastTsMs).format("YYYY-MM-DD HH:mm");
      } catch (e: any) {
        if (!alive) return;
        setErrMsg(e?.message ?? "Không thể tải dữ liệu trend");
        setTrend({ left: [], right: [] });
      }
    })();
    return () => {
      alive = false;
    };
  }, [ovenId, rangeMinutes]); // tránh đưa DashboardApi vào deps

  // Cleanup datas khi unmount
  useEffect(() => {
    return () => {
      setDatas((prev) => prev.filter((x) => x.id !== ovenId));
    };
  }, [ovenId]);

  // Nhận SignalR: chỉ đưa vào buffer
  useEffect(() => {
    if (!realTimeData) return;
    pendingRef.current.push(realTimeData);
  }, [realTimeData]);

  // Flush buffer 250ms: coalesce theo ID, chỉ setState khi SANG PHÚT MỚI
  useEffect(() => {
    if (flushTimerRef.current) clearInterval(flushTimerRef.current);
    flushTimerRef.current = window.setInterval(() => {
      const queue = pendingRef.current;
      if (queue.length === 0) return;

      const latestById = new Map<number, SignalRData>();
      for (let i = 0; i < queue.length; i++) {
        latestById.set(queue[i].id, queue[i]);
      }
      pendingRef.current = [];

      const curDatas = datasRef.current;
      let changed = false;
      const updatedDatas = curDatas.map((d) => {
        const s = latestById.get(d.id);
        if (!s) return d;

        const sMinute = dayjs(s.time).format("YYYY-MM-DD HH:mm");
        if (sMinute === lastMinuteRef.current) {
          lastProcessedSignalRRef.current = `${s.id}-${s.time}`;
          return d; // chưa sang phút → không render
        }

        // Sang phút mới
        lastMinuteRef.current = sMinute;
        changed = true;
        lastProcessedSignalRRef.current = `${s.id}-${s.time}`;

        const merged = mergeApiAndSignalRData(d, s);

        // cập nhật domain mới cho phút kế
        const lastTsMs = dayjs(s.time).valueOf();

        return merged;
      });

      if (!changed) return;

      // Cập nhật 1 lần
      setDatas(updatedDatas);

      // Map lại trend cho oven hiện tại (nếu có thay đổi)
      const current = updatedDatas.find((x) => x.id === ovenId);
      if (current) {
        const mapMerged = (side: "left" | "right") =>
          current.data.map((item) => ({
            ts: dayjs(item.dateChanged).valueOf(),
            time: dayjs(item.dateChanged).format("HH:mm"),
            noiAp: item[side].intTemp,
            khuon: item[side].platTemp,
            apSuat1: (item[side].pressure1 ?? 0) / 100,
            apSuat2: (item[side].pressure2 ?? 0) / 100,
          }));
        setTrend({ left: mapMerged("left"), right: mapMerged("right") });
      }
    }, FLUSH_MS) as unknown as number;

    return () => {
      if (flushTimerRef.current) {
        clearInterval(flushTimerRef.current);
        flushTimerRef.current = null;
      }
    };
  }, [ovenId, mergeApiAndSignalRData]);

  // Chọn bên theo tab
  const rawSideData: TrendRawPoint[] =
    activeTab === 0 ? trend.left : trend.right;

  // Dedup theo phút
  const chartData = useMemo<ChartDataPoint[]>(() => {
    if (!rawSideData.length) return [];
    const grouped = rawSideData.reduce((acc, p) => {
      const minuteTs = dayjs(p.ts).startOf("minute").valueOf();
      if (!acc[minuteTs]) acc[minuteTs] = [];
      acc[minuteTs].push(p);
      return acc;
    }, {} as Record<number, TrendRawPoint[]>);

    const out = Object.entries(grouped).map(([k, points]) => {
      const ts = Number(k);
      const avg = (sel: (x: TrendRawPoint) => number) =>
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
  }, [rawSideData]);

  useEffect(() => {
    if (
      chartToUse?.[chartToUse.length - 1]?.time !==
      chartData[chartData.length - 1]?.time
    ) {
      setChartToUse(chartData);
      updateDomain(chartData);
    }
  }, [chartData, updateDomain]);

  // Ẩn/hiện line
  const [visibleLines, setVisibleLines] = useState({
    noiAp: true,
    khuon: false,
    apSuat1: true,
    apSuat2: true,
  });

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };
  const handleLineToggle = (k: keyof typeof visibleLines) => {
    setVisibleLines((prev) => ({ ...prev, [k]: !prev[k] }));
  };

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <Typography
        variant="h6"
        sx={{
          textAlign: "center",
          fontWeight: 700,
          fontSize: "15px",
          fontFamily: "Roboto",
          color: "#000000",
        }}
      >
        BIỂU ĐỒ NHIỆT ĐỘ, ÁP SUẤT
      </Typography>

      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
            minHeight: 0,
            height: "32px",
            // chốt layout để tránh co giãn vi mô
            "& *": { minWidth: 0 },
          }}
        >
          {/* Dropdown chọn khoảng thời gian */}
          <FormControl size="small" sx={{ minWidth: 120, height: "32px" }}>
            <Select
              value={rangeMinutes}
              onChange={(e) => setRangeMinutes(Number(e.target.value))}
              sx={{
                fontSize: "12px",
                height: "28px",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#d0d0d0",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#1677FF",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#1677FF",
                  borderWidth: 2,
                },
                "& .MuiSelect-select": {
                  padding: "4px 8px",
                  display: "flex",
                  alignItems: "center",
                },
              }}
            >
              {DURATIONS.map((d) => (
                <MenuItem key={d} value={d} sx={{ fontSize: "14px" }}>
                  {d} phút
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Tabs Trái/Phải */}
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            TabIndicatorProps={{ style: { display: "none" } }}
            sx={{
              height: "32px",
              minHeight: "32px",
              "& .MuiTab-root": {
                minWidth: "40px",
                fontSize: "11px",
                fontWeight: 600,
                color: "white !important",
                textTransform: "uppercase",
                minHeight: "24px",
                height: "24px",
                padding: "2px 10px",
                margin: "0 1px",
                lineHeight: 1,
              },
              "& .Mui-selected": {
                backgroundColor: "#1677FF",
                borderRadius: "3px",
              },
            }}
          >
            <Tab
              label="Trái"
              sx={{ backgroundColor: "#D9D9D9", borderRadius: "3px" }}
            />
            <Tab
              label="Phải"
              sx={{ backgroundColor: "#D9D9D9", borderRadius: "3px" }}
            />
          </Tabs>
        </Box>
      </LocalizationProvider>

      {/* Chart */}
      <Box sx={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
        {errMsg && (
          <Typography variant="caption" color="error" sx={{ pl: 1 }}>
            {errMsg}
          </Typography>
        )}
        {!errMsg && !rawSideData.length && !realTimeData && (
          <Typography variant="caption" color="text.secondary" sx={{ pl: 1 }}>
            Không có dữ liệu để hiển thị
          </Typography>
        )}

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
                wrapperStyle={{ pointerEvents: "none" }} // tránh hover gây reflow
              />

              {/* Đường tham chiếu ngang ổn định */}
              {REF_Y.map((y) => (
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
                hide={!visibleLines.noiAp}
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
                hide={!visibleLines.khuon}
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
                hide={!visibleLines.apSuat1}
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
                hide={!visibleLines.apSuat2}
              />
            </LineChart>
          )}
        </StableContainer>
      </Box>

      {/* Legend */}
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
        <FormControlLabel
          label={
            <Typography
              sx={{ fontSize: "11px", color: "#ffc107", fontWeight: 500 }}
            >
              Nội áp
            </Typography>
          }
          labelPlacement="start"
          control={
            <Checkbox
              checked={visibleLines.noiAp}
              onChange={() => handleLineToggle("noiAp")}
              size="small"
              sx={{
                color: "#ffc107",
                "&.Mui-checked": { color: "#ffc107" },
                padding: "2px",
                "& .MuiSvgIcon-root": { fontSize: "16px" },
              }}
            />
          }
          sx={{
            margin: 0,
            "& .MuiFormControlLabel-label": { marginLeft: "4px" },
          }}
        />
        <FormControlLabel
          label={
            <Typography
              sx={{ fontSize: "11px", color: "#4caf50", fontWeight: 500 }}
            >
              Khuôn
            </Typography>
          }
          labelPlacement="start"
          control={
            <Checkbox
              checked={visibleLines.khuon}
              onChange={() => handleLineToggle("khuon")}
              size="small"
              sx={{
                color: "#4caf50",
                "&.Mui-checked": { color: "#4caf50" },
                padding: "2px",
                "& .MuiSvgIcon-root": { fontSize: "16px" },
              }}
            />
          }
          sx={{
            margin: 0,
            "& .MuiFormControlLabel-label": { marginLeft: "4px" },
          }}
        />
        <FormControlLabel
          label={
            <Typography
              sx={{ fontSize: "11px", color: "#2196f3", fontWeight: 500 }}
            >
              Áp suất 1
            </Typography>
          }
          labelPlacement="start"
          control={
            <Checkbox
              checked={visibleLines.apSuat1}
              onChange={() => handleLineToggle("apSuat1")}
              size="small"
              sx={{
                color: "#2196f3",
                "&.Mui-checked": { color: "#2196f3" },
                padding: "2px",
                "& .MuiSvgIcon-root": { fontSize: "16px" },
              }}
            />
          }
          sx={{
            margin: 0,
            "& .MuiFormControlLabel-label": { marginLeft: "4px" },
          }}
        />
        <FormControlLabel
          label={
            <Typography
              sx={{ fontSize: "11px", color: "#9c27b0", fontWeight: 500 }}
            >
              Áp suất 2
            </Typography>
          }
          labelPlacement="start"
          control={
            <Checkbox
              checked={visibleLines.apSuat2}
              onChange={() => handleLineToggle("apSuat2")}
              size="small"
              sx={{
                color: "#9c27b0",
                "&.Mui-checked": { color: "#9c27b0" },
                padding: "2px",
                "& .MuiSvgIcon-root": { fontSize: "16px" },
              }}
            />
          }
          sx={{
            margin: 0,
            "& .MuiFormControlLabel-label": { marginLeft: "4px" },
          }}
        />
      </Box>
    </Box>
  );
}

export default React.memo(OvenChart);
