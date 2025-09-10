import {
  Card,
  CardContent,
  Box,
  Typography,
  IconButton,
  Grid,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  Link,
} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import BarChartIcon from "@mui/icons-material/BarChart";
import WarningIcon from "@mui/icons-material/Warning";
import TvIcon from "@mui/icons-material/Tv";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import OvenChart from "./OvenChart";
import dayjs from "dayjs";

export interface OvenCardProps {
  title: string;
  workshopId: number;
  ovenId?: number; // Thêm ovenId

  // Trái
  maHangTrai: string;
  noiApTrai: number;
  khuonTrai: number;
  apSuat1Trai: number;
  apSuat2Trai: number;

  // Phải
  maHangPhai: string;
  noiApPhai: number;
  khuonPhai: number;
  apSuat1Phai: number;
  apSuat2Phai: number;

  // Tóm tắt
  soCt: number;
  slMucTieu: number;
  slThucTe: number;

  // Dữ liệu real-time từ SignalR (optional)
  realTimeData?: {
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
  };
}

const tableShell = {
  "& th, & td": {
    borderBottom: "1px solid",
    borderColor: "divider",
    py: 0.75,
    px: 1,
    minWidth: 0,
    wordBreak: "break-word",
  },
  "& .row > * + *": {
    // kẻ dọc
    borderLeft: "1px solid",
    borderColor: "divider",
  },
  "& thead th": { fontWeight: 700, bgcolor: "grey.100" },
  "& .MuiTable-root": {
    minWidth: 0,
    tableLayout: "auto",
  },
};

function SideTable({
  sideLabel,
  maHang,
  noiApLabel,
  khuonLabel,
  noiApValue,
  khuonValue,
  ap1Value,
  ap2Value,
}: {
  sideLabel: string;
  maHang: string;
  noiApLabel: string;
  khuonLabel: string;
  noiApValue: number;
  khuonValue: number;
  ap1Value: number;
  ap2Value: number;
}) {
  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{
        borderRadius: 1,
        overflow: "visible",
        "& .MuiTable-root": {
          minWidth: 0,
        },
      }}
    >
      <Table size="small" sx={tableShell}>
        <TableHead>
          <TableRow className="row">
            <TableCell
              colSpan={2}
              align="left"
              sx={{ fontWeight: 700, minWidth: 0 }}
            >
              {sideLabel}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {/* Mã hàng (header xám + hàng link, colSpan=2) */}
          <TableRow className="row">
            <TableCell
              colSpan={2}
              align="center"
              sx={{
                bgcolor: "grey.100",
                fontWeight: 400,
                fontSize: 13,
                minWidth: 0,
              }}
            >
              Mã hàng
            </TableCell>
          </TableRow>
          <TableRow className="row">
            <TableCell colSpan={2} sx={{ fontSize: 13, minWidth: 0 }}>
              <Link underline="hover" color="primary.main">
                {maHang}
              </Link>
            </TableCell>
          </TableRow>

          {/* Nội áp / Khuôn: header 2 cột + hàng số */}
          <TableRow className="row">
            <TableCell
              sx={{
                bgcolor: "grey.100",
                fontWeight: 400,
                fontSize: "12px",
                wordBreak: "break-word",
                minWidth: 0,
              }}
            >
              {noiApLabel}
            </TableCell>
            <TableCell
              sx={{
                bgcolor: "grey.100",
                fontWeight: 400,
                fontSize: "12px",
                wordBreak: "break-word",
                minWidth: 0,
              }}
            >
              {khuonLabel}
            </TableCell>
          </TableRow>
          <TableRow className="row">
            <TableCell align="center" sx={{ fontWeight: 700 }}>
              {noiApValue.toFixed(1)}
            </TableCell>
            <TableCell align="center" sx={{ fontWeight: 700 }}>
              {khuonValue.toFixed(1)}
            </TableCell>
          </TableRow>

          {/* Áp suất 1/2: header 2 cột + hàng số */}
          <TableRow className="row">
            <TableCell
              sx={{
                bgcolor: "grey.100",
                fontWeight: 400,
                fontSize: "12px",
                wordBreak: "break-word",
                minWidth: 0,
              }}
            >
              Áp suất 1(MPa)
            </TableCell>
            <TableCell
              sx={{
                bgcolor: "grey.100",
                fontWeight: 400,
                fontSize: "12px",
                wordBreak: "break-word",
                minWidth: 0,
              }}
            >
              Áp suất 2(MPa)
            </TableCell>
          </TableRow>
          <TableRow className="row">
            <TableCell align="center" sx={{ fontWeight: 700 }}>
              {ap1Value.toFixed(2)}
            </TableCell>
            <TableCell align="center" sx={{ fontWeight: 700 }}>
              {ap2Value.toFixed(2)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default function OvenCard(props: OvenCardProps) {
  const {
    title,
    ovenId,
    workshopId,
    maHangTrai,
    noiApTrai,
    khuonTrai,
    apSuat1Trai,
    apSuat2Trai,
    maHangPhai,
    noiApPhai,
    khuonPhai,
    apSuat1Phai,
    apSuat2Phai,
    soCt,
    slMucTieu,
    slThucTe,
    realTimeData,
  } = props;

  const [activeIcon, setActiveIcon] = useState<string>("info");
  const [data, setData] = useState<any>({ id: ovenId });
  const navigate = useNavigate();

  useEffect(() => {
    if (realTimeData?.id === data.id) {
      const time = dayjs(realTimeData?.time).format("HH:mm");
      const timeData = dayjs(data.time).format("HH:mm");
      if (time !== timeData) {
        setData(realTimeData);
      }
    }
  }, [realTimeData]);
  const getIconStyle = (name: string, activeColor: string) => ({
    color: "white",
    bgcolor: activeIcon === name ? activeColor : "#979797",
    borderRadius: "3px",
    "&:hover": {
      bgcolor: activeIcon === name ? activeColor : "#808080",
    },
  });
  return (
    <Card
      sx={{
        borderRadius: 2,
        boxShadow: 3,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        overflow: "hidden",
      }}
    >
      {/* Header: title trái + 4 icon phải */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          bgcolor: "success.main",
          color: "white",
          px: { xs: 1, sm: 2 },
          py: 1,
          borderTopLeftRadius: "inherit",
          borderTopRightRadius: "inherit",
          minWidth: 0,
          "& .MuiTypography-root": {
            fontSize: { xs: "0.875rem", sm: "1rem" },
            wordBreak: "break-word",
          },
        }}
      >
        <Typography variant="subtitle1" fontWeight={700}>
          {title}
        </Typography>
        <Box sx={{ display: "flex", gap: { xs: 0.5, sm: 1 }, flexShrink: 0 }}>
          <IconButton
            size="small"
            onClick={() => setActiveIcon("info")}
            sx={getIconStyle("info", "#1677FF")}
          >
            <InfoIcon fontSize="small" />
          </IconButton>

          <IconButton
            size="small"
            onClick={() => setActiveIcon("chart")}
            sx={getIconStyle("chart", "#1677FF")}
          >
            <BarChartIcon fontSize="small" />
          </IconButton>

          {/* Warning */}
          <IconButton
            size="small"
            onClick={() => {
              setActiveIcon("warning");
            }}
            sx={getIconStyle("warning", "#FFA500")}
            title="Xem cảnh báo"
          >
            <WarningIcon fontSize="small" />
          </IconButton>

          {/* Tv */}
          <IconButton
            size="small"
            onClick={() => {
              setActiveIcon("tv");

              navigate(`/tv/${props.ovenId}?workshopId=${workshopId}`);
            }}
            sx={getIconStyle("tv", "#1677FF")}
          >
            <TvIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <CardContent
        sx={{
          p: { xs: 1, sm: 1.25 },
          flex: 1,
          overflow: "hidden",
          minWidth: 0,
          "& .MuiTableContainer-root": {
            overflow: "visible",
          },
        }}
        style={{ paddingBottom: 10 }}
      >
        {activeIcon === "chart" ? (
          <OvenChart title={title} ovenId={ovenId || 0} realTimeData={data} />
        ) : (
          <Grid container spacing={{ xs: 0.5, sm: 1 }} sx={{ minWidth: 0 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <SideTable
                sideLabel="Trái"
                maHang={maHangTrai}
                noiApLabel="Nội áp trái (°C)"
                khuonLabel="Khuôn trái (°C)"
                noiApValue={noiApTrai}
                khuonValue={khuonTrai}
                ap1Value={apSuat1Trai}
                ap2Value={apSuat2Trai}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <SideTable
                sideLabel="Phải"
                maHang={maHangPhai}
                noiApLabel="Nội áp phải (°C)"
                khuonLabel="Khuôn phải (°C)"
                noiApValue={noiApPhai}
                khuonValue={khuonPhai}
                ap1Value={apSuat1Phai}
                ap2Value={apSuat2Phai}
              />
            </Grid>

            {/* Bảng tóm tắt ở cuối */}
            <Grid size={{ xs: 12 }}>
              <TableContainer
                component={Paper}
                variant="outlined"
                sx={{ borderRadius: 1 }}
              >
                <Table size="small" sx={tableShell}>
                  <TableHead>
                    <TableRow className="row">
                      <TableCell align="center" sx={{ minWidth: 0 }}>
                        <Box sx={{ fontSize: "12px", fontWeight: 400 }}>
                          Số CT (s/pcs)
                        </Box>
                      </TableCell>
                      <TableCell align="center" sx={{ minWidth: 0 }}>
                        <Box sx={{ fontSize: "12px", fontWeight: 400 }}>
                          SL mục tiêu
                        </Box>
                      </TableCell>
                      <TableCell align="center" sx={{ minWidth: 0 }}>
                        <Box sx={{ fontSize: "12px", fontWeight: 400 }}>
                          SL thực tế
                        </Box>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow className="row">
                      <TableCell align="center">{soCt.toFixed(1)}</TableCell>
                      <TableCell
                        align="center"
                        sx={{ color: "primary.main", fontWeight: 700 }}
                      >
                        {slMucTieu.toLocaleString()}
                      </TableCell>
                      <TableCell
                        align="center"
                        sx={{ color: "success.main", fontWeight: 700 }}
                      >
                        {slThucTe.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        )}
      </CardContent>
    </Card>
  );
}
