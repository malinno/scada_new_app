import React, { useState } from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
} from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { tireCodeFilterConfig } from "../../configs/filterConfigs";

interface TireCodeData {
  id: number;
  ovenName: string;
  tireCode: string;
  type: string;
  moldNumber: string;
  productionData: {
    [date: string]: { ca2: number; ca3: number; ca1: number };
  };
}

interface DailyTotal {
  [date: string]: { ca2: number; ca3: number; ca1: number; total: number };
}

// ---- Styles tái sử dụng
const headSx = {
  backgroundColor: "#f5f5f5",
  fontWeight: "bold",
  textAlign: "center" as const,
  py: 1,
  fontSize: "0.875rem",
  border: "1px solid #ddd",
  verticalAlign: "middle" as const,
  position: "sticky" as const,
  top: 0,
  zIndex: 500,
};

const headSubSx = {
  ...headSx,
  py: 0.5,
  px: 1,
  fontSize: "0.75rem",
  minWidth: 20, // Đặt chiều rộng tối thiểu cho các header cells
  width: 20,
};

// Styles cho các header cells được pin
const headPinnedSx = {
  ...headSx,
  position: "sticky" as const,
  left: 0,
  zIndex: 1000,
  width: 60,
  minWidth: 60,
};

const headMainSx = {
  ...headSx,
  position: "sticky" as const,
  left: 60, // Ngay sau cột tên lò (60px)
  zIndex: 1000,
  width: 100,
  minWidth: 100,
  backgroundColor: "#f5f5f5",
  boxSizing: "border-box",
};

const rowHoverSx = {
  "&:hover": {
    backgroundColor: "#f5f5f5",
    "& td": { backgroundColor: "#f5f5f5 !important" },
  },
};

const leftCellSx = {
  textAlign: "center" as const,
  fontWeight: "bold",
  border: "1px solid #ddd",
  py: 0.5,
  px: 1,
  fontSize: "0.75rem",
  position: "sticky" as const,
  left: 0,
  backgroundColor: "#f5f5f5",
  zIndex: 1000,
  width: 60,
  minWidth: 60,
  boxSizing: "border-box",
};

// Style cho cells tổng cộng
const totalCellSx = {
  ...leftCellSx,
  textAlign: "center" as const,
  fontWeight: "bold",
};

// Style cho cells tổng cộng với sticky positioning
const totalPinnedCellSx = {
  ...totalCellSx,
  position: "sticky" as const,
  left: 0,
  backgroundColor: "#f5f5f5",
  zIndex: 1000,
  boxSizing: "border-box",
};

const midTPCellSx = {
  textAlign: "center" as const,
  border: "1px solid #ddd",
  py: 0.5,
  px: 1,
  fontSize: "0.85rem", // làm T/P to hơn chút
  width: 28,
  minWidth: 28,
  fontWeight: 700,
  position: "sticky" as const,
  left: 60, // 60px cho cột tên lò
  backgroundColor: "#f5f5f5",
  zIndex: 1000,
  boxSizing: "border-box",
};

const mainCellSx = {
  textAlign: "left" as const,
  border: "1px solid #ddd",
  fontFamily: "Roboto Mono, monospace",
  py: 0.5,
  px: 1,
  fontSize: "0.72rem",
  position: "sticky" as const,
  left: 88, // 60px (tên lò) + 28px (T/P)
  backgroundColor: "#f5f5f5",
  zIndex: 1000,
  width: 200,
  minWidth: 200,
  boxSizing: "border-box",
};

const valCellSx = {
  textAlign: "center" as const,
  border: "1px solid #ddd",
  fontFamily: "Roboto Mono, monospace",
  py: 0.5,
  px: 1,
  fontSize: "0.72rem",
  minWidth: 60, // Đặt chiều rộng tối thiểu cho các cells dữ liệu
  width: 60,
  boxSizing: "border-box",
};

const TireCodeReportScreen: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [, setScrollPosition] = useState(0);

  const dates = [
    "01/08/2025",
    "02/08/2025",
    "03/08/2025",
    "04/08/2025",
    "05/08/2025",
    "06/08/2025",
    "07/08/2025",
    "08/08/2025",
    "09/08/2025",
    "10/08/2025",
    "11/08/2025",
    "12/08/2025",
    "13/08/2025",
    "14/08/2025",
    "15/08/2025",
    "16/08/2025",
    "17/08/2025",
    "18/08/2025",
    "19/08/2025",
    "20/08/2025",
    "21/08/2025",
    "22/08/2025",
    "23/08/2025",
    "24/08/2025",
    "25/08/2025",
    "26/08/2025",
    "27/08/2025",
    "28/08/2025",
    "29/08/2025",
    "30/08/2025",
    "31/08/2025",
  ];

  // Tạo dữ liệu mẫu với giá trị cố định để demo rõ ràng
  const createFixedProductionData = (baseValue: number = 0) => {
    const data: { [date: string]: { ca2: number; ca3: number; ca1: number } } =
      {};
    dates.forEach((date, index) => {
      data[date] = {
        ca2: baseValue + index,
        ca3: baseValue + index + 1,
        ca1: baseValue + index + 2,
      };
    });
    return data;
  };

  const sampleData: TireCodeData[] = [
    {
      id: 1,
      ovenName: "Oven001",
      tireCode: "80/90-14M/C 40P SCT-009/TL",
      type: "51P",
      moldNumber: "1",
      productionData: createFixedProductionData(5),
    },
    {
      id: 2,
      ovenName: "Oven002",
      tireCode: "90/90-12 44J MB520/TL(BIMC)",
      type: "51P",
      moldNumber: "2",
      productionData: createFixedProductionData(3),
    },
    {
      id: 3,
      ovenName: "Oven003",
      tireCode: "100/90-14M/C 44P SCT-010/TL",
      type: "52P",
      moldNumber: "3",
      productionData: createFixedProductionData(7),
    },
    {
      id: 4,
      ovenName: "Oven004",
      tireCode: "110/90-16M/C 48P SCT-011/TL",
      type: "53P",
      moldNumber: "4",
      productionData: createFixedProductionData(4),
    },
    {
      id: 5,
      ovenName: "Oven005",
      tireCode: "120/90-18M/C 52P SCT-012/TL",
      type: "54P",
      moldNumber: "5",
      productionData: createFixedProductionData(6),
    },
  ];

  const calculateDailyTotals = (): DailyTotal => {
    const totals: DailyTotal = {};
    dates.forEach((date) => {
      totals[date] = { ca2: 0, ca3: 0, ca1: 0, total: 0 };
      sampleData.forEach((item) => {
        const d = item.productionData[date];
        if (d) {
          totals[date].ca2 += d.ca2;
          totals[date].ca3 += d.ca3;
          totals[date].ca1 += d.ca1;
        }
      });
      totals[date].total =
        totals[date].ca2 + totals[date].ca3 + totals[date].ca1;
    });
    return totals;
  };

  const dailyTotals = calculateDailyTotals();

  const paginatedData = sampleData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.target as HTMLDivElement;
    setScrollPosition(target.scrollLeft);
  };

  return (
    <Box sx={{ p: 2, width: "100%", maxWidth: "100%" }}>
      <FilterWrapper config={tireCodeFilterConfig} />

      <Paper sx={{ mt: 2, overflow: "hidden", width: "87%" }}>
        <Box
          sx={{
            width: "100%",
            maxWidth: "100vw",
            overflow: "hidden",
          }}
        >
          <TableContainer
            onScroll={handleScroll}
            sx={{
              maxHeight: 600,
              overflowX: "auto",
              overflowY: "auto",

              "&::-webkit-scrollbar": {
                height: 8,
                width: 8,
              },
              "&::-webkit-scrollbar-track": {
                backgroundColor: "#f1f1f1",
              },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: "#c1c1c1",
                borderRadius: 4,
              },
              "&::-webkit-scrollbar-thumb:hover": {
                backgroundColor: "#a8a8a8",
              },
            }}
          >
            <Table
              stickyHeader
              size="small"
              sx={{
                fontFamily: "Roboto, sans-serif",
                minWidth: 15000,
                width: 15000,
                tableLayout: "fixed",
                borderCollapse: "separate",
                borderSpacing: 0,
                "& .MuiTableCell-root": {
                  boxSizing: "border-box",
                  borderCollapse: "separate",
                },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell rowSpan={2} sx={headPinnedSx} colSpan={2}>
                    Tên lò
                  </TableCell>

                  <TableCell rowSpan={2} sx={headMainSx}>
                    Mã lốp
                  </TableCell>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      ...headMainSx,
                      width: 20,
                      minWidth: 20,
                      left: 316, // 60 + 28 + 200 + 28
                    }}
                  >
                    Kiểu
                  </TableCell>
                  <TableCell
                    rowSpan={2}
                    sx={{
                      ...headMainSx,
                      width: 20,
                      minWidth: 20,
                      left: 396, // 60 + 28 + 200 + 28 + 80
                    }}
                  >
                    Số khuôn
                  </TableCell>

                  {dates.map((date) => (
                    <TableCell
                      key={date}
                      colSpan={3}
                      sx={{ ...headSx, width: 180, minWidth: 180 }}
                    >
                      {date}
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  {dates.map((date) => (
                    <React.Fragment key={date}>
                      <TableCell sx={headSubSx}>Ca 2</TableCell>
                      <TableCell sx={headSubSx}>Ca 3</TableCell>
                      <TableCell sx={headSubSx}>Ca 1</TableCell>
                    </React.Fragment>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {paginatedData.map((row) => (
                  <React.Fragment key={row.id}>
                    {/* DÒNG T */}
                    <TableRow hover sx={rowHoverSx}>
                      <TableCell rowSpan={2} sx={leftCellSx}>
                        {row.ovenName}
                      </TableCell>

                      <TableCell sx={midTPCellSx}>T</TableCell>

                      {/* KHÔNG dùng rowSpan nữa: render dữ liệu cho dòng T */}
                      <TableCell sx={mainCellSx}>{row.tireCode}</TableCell>
                      <TableCell
                        sx={{
                          ...mainCellSx,
                          left: 316, // 60 + 28 + 200 + 28
                          width: 80,
                          minWidth: 80,
                        }}
                      >
                        {row.type}
                      </TableCell>
                      <TableCell
                        sx={{
                          ...mainCellSx,
                          left: 396, // 60 + 28 + 200 + 28 + 80
                          width: 80,
                          minWidth: 80,
                        }}
                      >
                        {row.moldNumber}
                      </TableCell>

                      {dates.map((date) => (
                        <React.Fragment key={date}>
                          <TableCell sx={valCellSx}>
                            {row.productionData[date]?.ca2 ?? 0}
                          </TableCell>
                          <TableCell sx={valCellSx}>
                            {row.productionData[date]?.ca3 ?? 0}
                          </TableCell>
                          <TableCell sx={valCellSx}>
                            {row.productionData[date]?.ca1 ?? 0}
                          </TableCell>
                        </React.Fragment>
                      ))}
                    </TableRow>

                    {/* DÒNG P */}
                    <TableRow hover sx={rowHoverSx}>
                      <TableCell sx={midTPCellSx}>P</TableCell>

                      {/* Lặp lại dữ liệu cho dòng P (2 row riêng biệt) */}
                      <TableCell sx={mainCellSx}>{row.tireCode}</TableCell>
                      <TableCell
                        sx={{
                          ...mainCellSx,
                          left: 316, // 60 + 28 + 200 + 28
                          width: 80,
                          minWidth: 80,
                        }}
                      >
                        {row.type}
                      </TableCell>
                      <TableCell
                        sx={{
                          ...mainCellSx,
                          left: 396, // 60 + 28 + 200 + 28 + 80
                          width: 80,
                          minWidth: 80,
                        }}
                      >
                        {row.moldNumber}
                      </TableCell>

                      {dates.map((date) => (
                        <React.Fragment key={date}>
                          <TableCell sx={valCellSx}>
                            {row.productionData[date]?.ca2 ?? 0}
                          </TableCell>
                          <TableCell sx={valCellSx}>
                            {row.productionData[date]?.ca3 ?? 0}
                          </TableCell>
                          <TableCell sx={valCellSx}>
                            {row.productionData[date]?.ca1 ?? 0}
                          </TableCell>
                        </React.Fragment>
                      ))}
                    </TableRow>
                  </React.Fragment>
                ))}

                {/* Tổng ca */}
                <TableRow
                  sx={{
                    "& td": {
                      fontWeight: "bold",
                    },
                  }}
                >
                  {/* Có cột T/P → colSpan = 5 */}
                  <TableCell colSpan={5} sx={totalPinnedCellSx}>
                    Tổng ca
                  </TableCell>
                  {dates.map((date) => (
                    <React.Fragment key={date}>
                      <TableCell sx={valCellSx}>
                        {dailyTotals[date]?.ca2 ?? 0}
                      </TableCell>
                      <TableCell sx={valCellSx}>
                        {dailyTotals[date]?.ca3 ?? 0}
                      </TableCell>
                      <TableCell sx={valCellSx}>
                        {dailyTotals[date]?.ca1 ?? 0}
                      </TableCell>
                    </React.Fragment>
                  ))}
                </TableRow>

                {/* Tổng ngày */}
                <TableRow
                  sx={{
                    "& td": {
                      fontWeight: "bold",
                    },
                  }}
                >
                  <TableCell colSpan={5} sx={totalPinnedCellSx}>
                    Tổng ngày
                  </TableCell>
                  {dates.map((date) => (
                    <TableCell
                      key={date}
                      colSpan={3}
                      sx={{ ...valCellSx, width: 180, minWidth: 180 }}
                    >
                      {dailyTotals[date]?.total ?? 0}
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        <TablePagination
          rowsPerPageOptions={[10, 20, 50, 100]}
          component="div"
          count={sampleData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          labelRowsPerPage="máy / trang"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} của ${count} máy`
          }
          sx={{
            borderTop: "1px solid #ddd",
            "& .MuiTablePagination-toolbar": {
              paddingLeft: 2,
              paddingRight: 2,
            },
          }}
        />
      </Paper>
    </Box>
  );
};

export default TireCodeReportScreen;
