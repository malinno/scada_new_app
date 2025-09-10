import React, { useState, useMemo } from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
} from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { monthlyProductionFilterConfig } from "../../configs/filterConfigs";

// Dữ liệu mẫu dựa trên hình ảnh
const tireData = [
  {
    code: "90/90-14 M/C 46P NR83/TL",
    data: [
      5402, 4983, 5056, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0,
    ],
  },
  {
    code: "130/70-13 M/C 62P SCT 007/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "80/90-16 M/C 43P SS-560F/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "90/100-16 M/C 51P GP-22 Z",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "70/90-17 38P NR69",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "2.25-17 4PR 33L NF26",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "80/90-17 50P NR69",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "120/80-16 M/C 60P SS-530R/TL (SNI)",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "140/70-14 M/C 62P SCT 005R/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "110/70-14 M/C 56P NR82",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  // Thêm dữ liệu mẫu để test phân trang
  {
    code: "100/90-18 M/C 58P NR83/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "120/70-17 M/C 58P SS-560F/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "130/80-17 M/C 65P GP-22 Z",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "90/80-16 M/C 48P NR69",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "3.00-18 4PR 40L NF26",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "100/80-17 M/C 52P NR69",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "140/80-16 M/C 70P SS-530R/TL (SNI)",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "150/70-14 M/C 70P SCT 005R/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "120/70-14 M/C 58P NR82",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "110/80-16 M/C 58P NR83/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "130/90-15 M/C 65P SCT 007/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "90/100-17 M/C 50P SS-560F/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "100/90-16 M/C 58P GP-22 Z",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "80/100-17 45P NR69",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "2.50-17 4PR 36L NF26",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "90/80-17 48P NR69",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "130/70-16 M/C 62P SS-530R/TL (SNI)",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "150/60-14 M/C 65P SCT 005R/TL",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
  {
    code: "130/60-14 M/C 60P NR82",
    data: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0,
    ],
  },
];

// Dữ liệu tổng ca và tổng ngày từ hình ảnh
const totalData = {
  ca1: [5056, 0, 0, 0, 0, 0, 0, 0, 0],
  ca2: [5402, 0, 0, 0, 0, 0, 0, 0, 0],
  ca3: [4983, 0, 0, 0, 0, 0, 0, 0, 0],
  daily: [15441, 9488, 4373, 13701, 13701, 13376, 478, 13376, 13],
};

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
];

const MonthlyProductionReportScreen: React.FC = () => {
  const [sortField, setSortField] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const formatNumber = (num: number) => {
    if (num === 0) return "";
    return num.toLocaleString();
  };

  // Tính toán dữ liệu phân trang
  const paginatedTireData = useMemo(() => {
    // Nếu chọn hiển thị tất cả (100+), không phân trang
    if (rowsPerPage >= tireData.length) {
      return tireData;
    }
    const startIndex = page * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return tireData.slice(startIndex, endIndex);
  }, [page, rowsPerPage]);

  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={monthlyProductionFilterConfig} />

      <Paper sx={{ mt: 2 }}>
        {/* Header cố định */}
        <Table sx={{ tableLayout: "fixed" }}>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  backgroundColor: "#f5f5f5",
                  fontWeight: "bold",
                  border: "1px solid #ddd",

                  width: "200px",
                  maxWidth: "200px",
                }}
              >
                <TableSortLabel
                  active={sortField === "code"}
                  direction={sortField === "code" ? sortDirection : "asc"}
                  onClick={() => handleSort("code")}
                >
                  Mã lốp
                </TableSortLabel>
              </TableCell>
              {dates.map((date) => (
                <TableCell
                  key={date}
                  align="center"
                  colSpan={3}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    border: "1px solid #ddd",
                    width: "150px",
                    maxWidth: "150px",
                  }}
                >
                  {date}
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell
                sx={{ backgroundColor: "#f5f5f5", border: "1px solid #ddd" }}
              ></TableCell>
              {dates.map((date) => (
                <>
                  <TableCell
                    key={`${date}-ca1`}
                    align="right"
                    sx={{
                      backgroundColor: "#f5f5f5",
                      fontWeight: "bold",
                      border: "1px solid #ddd",
                      width: "50px",
                      maxWidth: "50px",
                    }}
                  >
                    Ca 1
                  </TableCell>
                  <TableCell
                    key={`${date}-ca2`}
                    align="right"
                    sx={{
                      backgroundColor: "#f5f5f5",
                      fontWeight: "bold",
                      border: "1px solid #ddd",
                      width: "50px",
                      maxWidth: "50px",
                    }}
                  >
                    Ca 2
                  </TableCell>
                  <TableCell
                    key={`${date}-ca3`}
                    align="right"
                    sx={{
                      backgroundColor: "#f5f5f5",
                      fontWeight: "bold",
                      border: "1px solid #ddd",
                      width: "50px",
                      maxWidth: "50px",
                    }}
                  >
                    Ca 3
                  </TableCell>
                </>
              ))}
            </TableRow>
          </TableHead>
        </Table>

        {/* Dữ liệu có thể scroll */}
        <TableContainer
          sx={{
            maxHeight: "55vh",
            overflowX: "auto",
            overflowY: "auto",
            "&::-webkit-scrollbar": {
              width: "0px",
              height: "0px",
            },
            "&::-webkit-scrollbar-track": {
              background: "transparent",
            },
            "&::-webkit-scrollbar-thumb": {
              background: "transparent",
            },
            "&::-webkit-scrollbar-thumb:hover": {
              background: "transparent",
            },
            scrollbarWidth: "none", // Firefox
            msOverflowStyle: "none", // IE and Edge
          }}
        >
          <Table stickyHeader sx={{ tableLayout: "fixed" }}>
            <TableBody>
              {paginatedTireData.map((tire, rowIndex) => (
                <TableRow key={tire.code} sx={{ height: 40 }}>
                  <TableCell
                    sx={{
                      fontWeight: "medium",
                      border: "1px solid #ddd",
                      backgroundColor: rowIndex % 2 === 0 ? "#fafafa" : "white",
                      padding: "8px 12px",
                      fontSize: "0.875rem",
                      width: "200px",
                      maxWidth: "200px",
                    }}
                  >
                    {tire.code}
                  </TableCell>
                  {dates.map((date, dateIndex) => (
                    <>
                      <TableCell
                        key={`${tire.code}-${date}-ca1`}
                        align="right"
                        sx={{
                          border: "1px solid #ddd",
                          backgroundColor:
                            rowIndex % 2 === 0 ? "#fafafa" : "white",
                          padding: "8px 12px",
                          fontSize: "0.875rem",
                          width: "50px",
                          maxWidth: "50px",
                        }}
                      >
                        {formatNumber(tire.data[dateIndex * 3] || 0)}
                      </TableCell>
                      <TableCell
                        key={`${tire.code}-${date}-ca2`}
                        align="right"
                        sx={{
                          border: "1px solid #ddd",
                          backgroundColor:
                            rowIndex % 2 === 0 ? "#fafafa" : "white",
                          padding: "8px 12px",
                          fontSize: "0.875rem",
                          width: "50px",
                          maxWidth: "50px",
                        }}
                      >
                        {formatNumber(tire.data[dateIndex * 3 + 1] || 0)}
                      </TableCell>
                      <TableCell
                        key={`${tire.code}-${date}-ca3`}
                        align="right"
                        sx={{
                          border: "1px solid #ddd",
                          backgroundColor:
                            rowIndex % 2 === 0 ? "#fafafa" : "white",
                          padding: "8px 12px",
                          fontSize: "0.875rem",
                          width: "50px",
                          maxWidth: "50px",
                        }}
                      >
                        {formatNumber(tire.data[dateIndex * 3 + 2] || 0)}
                      </TableCell>
                    </>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Tổng ca và tổng ngày cố định */}
        <Table sx={{ tableLayout: "fixed" }}>
          <TableBody>
            {/* Tổng ca */}
            <TableRow sx={{ height: 40 }}>
              <TableCell
                sx={{
                  fontWeight: "bold",

                  border: "1px solid #ddd",
                  padding: "8px 12px",
                  fontSize: "0.875rem",
                  width: "200px",
                  maxWidth: "200px",
                }}
              >
                Tổng ca
              </TableCell>
              {dates.map((date, dateIndex) => (
                <>
                  <TableCell
                    key={`total-${date}-ca1`}
                    align="right"
                    sx={{
                      fontWeight: "bold",

                      border: "1px solid #ddd",
                      padding: "8px 12px",
                      fontSize: "0.875rem",
                      width: "50px",
                      maxWidth: "50px",
                    }}
                  >
                    {formatNumber(totalData.ca1[dateIndex] || 0)}
                  </TableCell>
                  <TableCell
                    key={`total-${date}-ca2`}
                    align="right"
                    sx={{
                      fontWeight: "bold",

                      border: "1px solid #ddd",
                      padding: "8px 12px",
                      fontSize: "0.875rem",
                      width: "50px",
                      maxWidth: "50px",
                    }}
                  >
                    {formatNumber(totalData.ca2[dateIndex] || 0)}
                  </TableCell>
                  <TableCell
                    key={`total-${date}-ca3`}
                    align="right"
                    sx={{
                      fontWeight: "bold",

                      border: "1px solid #ddd",
                      padding: "8px 12px",
                      fontSize: "0.875rem",
                      width: "50px",
                      maxWidth: "50px",
                    }}
                  >
                    {formatNumber(totalData.ca3[dateIndex] || 0)}
                  </TableCell>
                </>
              ))}
            </TableRow>

            {/* Tổng ngày */}
            <TableRow sx={{ height: 40 }}>
              <TableCell
                sx={{
                  fontWeight: "bold",

                  border: "1px solid #ddd",
                  padding: "8px 12px",
                  fontSize: "0.875rem",
                  width: "200px",
                  maxWidth: "200px",
                }}
              >
                Tổng ngày
              </TableCell>
              {dates.map((date, dateIndex) => (
                <TableCell
                  key={`daily-total-${date}`}
                  align="right"
                  colSpan={3}
                  sx={{
                    fontWeight: "bold",

                    border: "1px solid #ddd",
                    padding: "8px 12px",
                    fontSize: "0.875rem",
                    width: "150px",
                    maxWidth: "150px",
                  }}
                >
                  {formatNumber(totalData.daily[dateIndex] || 0)}
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </Paper>

      <TablePagination
        rowsPerPageOptions={[
          20,
          50,
          { value: tireData.length, label: "Tất cả" },
        ]}
        component="div"
        count={tireData.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Số hàng mỗi trang:"
        labelDisplayedRows={({ from, to, count }) =>
          rowsPerPage >= tireData.length
            ? `Tất cả ${count} hàng`
            : `${from}-${to} của ${count !== -1 ? count : `hơn ${to}`}`
        }
        sx={{
          borderTop: "1px solid #e0e0e0",
          backgroundColor: "#fafafa",
        }}
      />
    </Box>
  );
};

export default MonthlyProductionReportScreen;
