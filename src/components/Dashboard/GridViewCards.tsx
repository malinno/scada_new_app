import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import { Grid, TablePagination, Typography } from "@mui/material";
import { useState } from "react";
import OvenCard, { type OvenCardProps } from "../Dashboard/OvenCard";

const ColorItem = styled(Paper)(({ theme }) => ({
  height: "28px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  // MUI Material không có theme.applyStyles -> dùng palette.mode
  ...(theme.palette.mode === "dark" ? { backgroundColor: "#1A2027" } : {}),
}));

export default function GridViewCards({
  rows,
  realTimeData,
}: {
  rows: any[];
  realTimeData?: any[];
}) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const cardData: OvenCardProps[] = rows.map((row: any, index: number) => {
    // Tìm dữ liệu real-time cho oven này
    const realTimeItem = realTimeData?.find((item) => item.id === row.id);

    return {
      title: row.oven || `Oven ${index + 1}`,
      ovenId: row.id, // Thêm ovenId từ row data

      // BẮT BUỘC: id để OvenChart gọi API
      workshopId: row.workshopId, // Sử dụng workshopId từ row data

      // Trái
      maHangTrai: row.maHangTrai || "N/A",
      noiApTrai: row.nhietDoNoiApTrai || 0,
      khuonTrai: row.nhietDoKhuonTrai || 0,
      apSuat1Trai: row.apSuat1Trai || 0,
      apSuat2Trai: row.apSuat2Trai || 0,

      // Phải
      maHangPhai: row.maHangPhai || "N/A",
      noiApPhai: row.nhietDoNoiApPhai || 0,
      khuonPhai: row.nhietDoKhuonPhai || 0,
      apSuat1Phai: row.apSuat1Phai || 0,
      apSuat2Phai: row.apSuat2Phai || 0,

      // Tóm tắt
      soCt: row.soCt || 0,
      slMucTieu: row.slMucTieu || 0,
      slThucTe: row.slThucTe || 0,

      // Dữ liệu real-time
      realTimeData: realTimeItem
        ? {
            id: realTimeItem.id,
            time: realTimeItem.time,
            left: realTimeItem.left,
            right: realTimeItem.right,
          }
        : undefined,
    };
  });
  const colors = [
    "#D3D3D3", // TẮT MÁY - Light gray
    "#87CEEB", // T/G VÔ ÍCH - Sky blue
    "#228B22", // T/G HỮU ÍCH - Dark green
    "#FFA500", // DÙNG - Orange
    "#FF0000", // LỖI - Red
    "#4169E1", // ĐỔI MÃ - Royal blue
    "#9ACD32", // HẾT KHSX - Yellow green
    "#800080", // HIỆU CHỈNH - Purple
    "#8A2BE2", // THAY KHUÔN - Blue violet
    "#32CD32", // CHỜ NVL - Lime green
  ];

  const colorLabels = [
    "TẮT MÁY",
    "T/G VÔ ÍCH",
    "T/G HỮU ÍCH",
    "DÙNG",
    "LỖI",
    "ĐỔI MÃ",
    "HẾT KHSX",
    "HIỆU CHỈNH",
    "THAY KHUÔN",
    "CHỜ NVL",
  ];

  const handleChangePage = (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => setPage(newPage);
  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const currentCards = cardData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ flexGrow: 1, mx: 1, my: 1 }}>
      {/* Scrollable container for cards */}
      <Box sx={{ height: "calc(100vh - 268px)", overflowY: "auto" }}>
        <Grid container spacing={{ xs: 1, sm: 1.5, md: 2 }}>
          {currentCards.map((card, index) => (
            <Grid
              size={{
                xs: 12,
                sm: 6,
                md: 6,
                lg: 4,
                xl: 3,
              }}
              key={index}
              sx={{
                padding: { xs: "3px", sm: "5px" },
                minWidth: 0,
              }}
            >
              <OvenCard {...card} />
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Pagination */}
      <TablePagination
        component="div"
        count={cardData.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[4, 8, 12, 16]}
        labelRowsPerPage="Số hàng mỗi trang:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} trong ${count !== -1 ? count : `nhiều hơn ${to}`}`
        }
      />

      {/* Color bar */}
      <Box sx={{ display: "flex", gap: 0.5, overflowX: "auto" }}>
        {colors.map((color, index) => (
          <ColorItem
            key={index}
            sx={{ backgroundColor: color, minWidth: "5%", flex: 1 }}
          >
            <Typography
              variant="caption"
              sx={{
                fontSize: "10px",
                fontWeight: 600,
                color: "white",
                textShadow: "1px 1px 2px rgba(0,0,0,0.7)",
                textAlign: "center",
                lineHeight: 1.2,
              }}
            >
              {colorLabels[index]}
            </Typography>
          </ColorItem>
        ))}
      </Box>
    </Box>
  );
}
