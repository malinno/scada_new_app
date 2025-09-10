import React, { useMemo, useState, useEffect } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  TablePagination,
  Divider,
  ButtonBase,
} from "@mui/material";
import { WorkshopApi, DashboardApi } from "../../api";
import type { Workshop, AndonMachine } from "../../api";

// Status types and color mapping
type AndonStatus =
  | "off"
  | "wasteTime"
  | "usefulTime"
  | "stop"
  | "error"
  | "changeCode"
  | "noPlan"
  | "adjust"
  | "changeMold"
  | "waitingMaterial";

const STATUS_COLORS: Record<AndonStatus, string> = {
  off: "#BDBDBD",
  wasteTime: "#14b3ff",
  usefulTime: "#2e7d32",
  stop: "#ffa000",
  error: "#e00000",
  changeCode: "#0b73ff",
  noPlan: "#6b5f00",
  adjust: "#7b1fa2",
  changeMold: "#8a00ff",
  waitingMaterial: "#58e70c",
};

interface MachineItem {
  id: number;
  name: string;
  area: number;
  status: AndonStatus;
  color: string;
  colorBase: string;
  priorityStatus: number;
}

function formatTimer(seconds: number) {
  const h = Math.floor(seconds / 3600)
    .toString()
    .padStart(2, "0");
  const m = Math.floor((seconds % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${h} ${m}:${s}`;
}

function AreaHeader({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <ButtonBase onClick={onClick} sx={{ width: "100%", borderRadius: 1 }}>
      <Paper
        elevation={active ? 2 : 0}
        sx={{
          bgcolor: active ? "#cfe0ff" : "#e6eefc",
          color: "#000",
          fontWeight: 700,
          p: 1,
          textAlign: "center",
          border: "1px solid #cfe0ff",
          width: "100%",
        }}
      >
        {label}
      </Paper>
    </ButtonBase>
  );
}

function AndonTile({ item, index }: { item: MachineItem; index: number }) {
  // Use color from API if available, otherwise fallback to status color
  const bg = item.color || STATUS_COLORS[item.status];
  const timer = useMemo(() => 60 * 23 + (index % 60), [index]);
  return (
    <Paper
      elevation={1}
      sx={{
        bgcolor: bg,
        color: "#fff",
        borderRadius: 1,
        overflow: "hidden",
        minHeight: 88,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        border: "1px solid rgba(0,0,0,0.08)",
      }}
    >
      <Box sx={{ p: 1, textAlign: "center", fontWeight: 700 }}>{item.name}</Box>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.4)" }} />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 0,
          fontSize: 12,
        }}
      >
        <Box sx={{ textAlign: "center", py: 0.75 }}>
          00 {formatTimer(timer)}
        </Box>
        <Box
          sx={{
            textAlign: "center",
            py: 0.75,
            borderLeft: "1px solid rgba(255,255,255,0.4)",
          }}
        >
          00 {formatTimer(timer)}
        </Box>
      </Box>
    </Paper>
  );
}

const LEGEND: Array<{ key: AndonStatus; label: string }> = [
  { key: "off", label: "TẮT MÁY" },
  { key: "wasteTime", label: "T/G VÔ ÍCH" },
  { key: "usefulTime", label: "T/G HỮU ÍCH" },
  { key: "stop", label: "DỪNG" },
  { key: "error", label: "LỖI" },
  { key: "changeCode", label: "ĐỔI MÃ" },
  { key: "noPlan", label: "HẾT KHSX" },
  { key: "adjust", label: "HIỆU CHỈNH" },
  { key: "changeMold", label: "THAY KHUÔN" },
  { key: "waitingMaterial", label: "CHỜ NVL" },
];

const AndonScreen: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(30);
  const [activeArea, setActiveArea] = useState<number>(1);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [andonMachines, setAndonMachines] = useState<AndonMachine[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch workshops data
  useEffect(() => {
    const fetchWorkshops = async () => {
      try {
        setLoading(true);
        const data = await WorkshopApi.getWorkshops();
        setWorkshops(data);
        if (data.length > 0) {
          setActiveArea(data[0].id);
        }
      } catch (error) {
        console.error("Error fetching workshops:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkshops();
  }, []);

  // Fetch andon machines data when activeArea changes
  useEffect(() => {
    const fetchAndonMachines = async () => {
      if (activeArea) {
        try {
          const data = await DashboardApi.getAndonMachines(activeArea);
          setAndonMachines(data);
        } catch (error) {
          setAndonMachines([]);
        }
      }
    };

    fetchAndonMachines();
  }, [activeArea]);

  // Convert AndonMachine to MachineItem with status mapping
  const machinesWithData = useMemo(() => {
    if (andonMachines.length === 0) return [];

    return andonMachines.map((machine) => {
      // Map priorityStatus to AndonStatus (you can adjust this mapping based on your business logic)
      const statusMap: Record<number, AndonStatus> = {
        0: "off",
        1: "usefulTime",
        2: "stop",
        3: "error",
        4: "changeCode",
        5: "noPlan",
        6: "adjust",
        7: "changeMold",
        8: "waitingMaterial",
      };

      return {
        id: machine.id,
        name: machine.ovenNo,
        area: machine.workshopId,
        status: statusMap[machine.priorityStatus] || "off",
        color: machine.color,
        colorBase: machine.colorBase,
        priorityStatus: machine.priorityStatus,
      } as MachineItem;
    });
  }, [andonMachines]);

  const filtered = useMemo(() => {
    return machinesWithData.filter((m) => m.area === activeArea);
  }, [machinesWithData, activeArea]);

  const paged = useMemo(() => {
    const start = page * rowsPerPage;
    const end = start + rowsPerPage;
    return filtered.slice(start, end);
  }, [filtered, page, rowsPerPage]);

  if (loading) {
    return (
      <Box sx={{ p: 1, textAlign: "center" }}>
        <Typography>Đang tải dữ liệu khu vực...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 1 }}>
      {/* Area tabs - dynamic from workshops data */}
      <Grid container spacing={1} sx={{ mb: 0.5 }}>
        {workshops.map((workshop) => (
          <Grid key={workshop.id} size={{ xs: 12, sm: 6, md: 3 }}>
            <AreaHeader
              label={workshop.name}
              active={activeArea === workshop.id}
              onClick={() => {
                setActiveArea(workshop.id);
                setPage(0);
              }}
            />
          </Grid>
        ))}
      </Grid>

      {/* Single layout: tiles grid for the selected area */}
      {filtered.length === 0 ? (
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" color="text.secondary">
            Không có máy nào trong khu vực này
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={1}>
          {paged.map((m, idx) => (
            <Grid key={m.id} size={{ xs: 12, sm: 6, md: 3 }}>
              <AndonTile item={m} index={idx} />
            </Grid>
          ))}
        </Grid>
      )}
      {/* Footer: Row 2 - pagination (single line, right aligned) */}
      {filtered.length > 0 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            width: "100%",
            overflow: "hidden",
          }}
        >
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[12, 20, 30, 40]}
            labelRowsPerPage="Số máy mỗi trang:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} trong ${count}`
            }
            sx={{
              width: "auto",
              "& .MuiTablePagination-toolbar": {
                flexWrap: "nowrap",
                minHeight: 32,
                gap: 0.5,
              },
              "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                {
                  whiteSpace: "nowrap",
                },
              "& .MuiTablePagination-spacer": { flex: "0 0 auto" },
            }}
          />
        </Box>
      )}
      {/* Footer: Row 1 - legend (single line) */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          mt: 1,
          pb: 0.5,
        }}
      >
        {LEGEND.map((lg) => (
          <Paper
            key={lg.key}
            sx={{
              bgcolor: STATUS_COLORS[lg.key],
              color: "#fff",
              px: 2,
              py: 0.75,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 0.5,
              boxShadow: 0,
              flex: 1,
              minWidth: 0,
              mx: 0.25,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                lineHeight: 1,
                fontSize: "0.75rem",
                textAlign: "center",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {lg.label}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default AndonScreen;
