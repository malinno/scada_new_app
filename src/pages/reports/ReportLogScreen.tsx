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
import { reportLogFilterConfig } from "../../configs/filterConfigs";

interface ReportLogData {
  id: number;
  detectionTime: string;
  type: "Lò nhiệt" | "Đường ống";
  name: string;
  parameters: string;
  message: string;
  confirmedBy: string;
  confirmationTime: string;
}

const ReportLogScreen: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  // Sample data - replace with actual data from API
  const sampleData: ReportLogData[] = Array.from(
    { length: 83 },
    (_, index) => ({
      id: index + 1,
      detectionTime: `08/08/2025 ${String(10 + (index % 8)).padStart(
        2,
        "0"
      )}:${String((index * 23) % 60).padStart(2, "0")}:02`,
      type: (["Lò nhiệt", "Đường ống"] as const)[index % 2],
      name:
        index % 2 === 0
          ? `Oven ${String(index + 1).padStart(3, "0")}`
          : `Đường ống ${index + 1}`,
      parameters: [
        "Nhiệt độ nội áp trái (°C)",
        "Nhiệt độ khuôn phải (°C)",
        "Áp suất 1 trái (MPa)",
        "Áp suất 2 phải (MPa)",
        "Nhiệt độ nội áp phải (°C)",
        "Nhiệt độ khuôn trái (°C)",
        "Áp suất 1 phải (MPa)",
        "Áp suất 2 trái (MPa)",
      ][index % 8],
      message: `[Oven001] Vào 08/08/2025 10:23:02 - Nhiệt độ nội áp trái là 115.1, nhỏ hơn 150.0°C`,
      confirmedBy: "Nguyễn Văn A",
      confirmationTime: `08/08/2025 ${String(10 + (index % 8)).padStart(
        2,
        "0"
      )}:${String((index * 23) % 60).padStart(2, "0")}:02`,
    })
  );

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedData = sampleData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={reportLogFilterConfig} />

      <Paper sx={{ mt: 2, overflow: "hidden" }}>
        <TableContainer>
          <Table
            stickyHeader
            size="small"
            sx={{ fontFamily: "Roboto, sans-serif" }}
          >
            <TableHead>
              <TableRow>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 60,
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  STT
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 150,
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  T/G phát hiện
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 100,
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  Loại
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 120,
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  Tên
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 200,
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  Thông số
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 300,
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  Thông điệp
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 120,
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  Xác nhận bởi
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 150,
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                  }}
                >
                  T/G xác nhận
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedData.map((row) => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{
                    "&:hover": {
                      backgroundColor: "#f5f5f5",
                      "& td": {
                        backgroundColor: "#f5f5f5 !important",
                      },
                    },
                  }}
                >
                  <TableCell
                    sx={{
                      textAlign: "center",
                      fontWeight: "bold",
                      border: "1px solid #ddd",
                      borderRight: "1px solid #ddd",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.875rem",
                    }}
                  >
                    {row.id}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "center",
                      border: "1px solid #ddd",
                      borderRight: "1px solid #ddd",
                      fontFamily: "Roboto Mono, monospace",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.detectionTime}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "center",
                      border: "1px solid #ddd",
                      borderRight: "1px solid #ddd",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.type}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "center",
                      border: "1px solid #ddd",
                      borderRight: "1px solid #ddd",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.name}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "left",
                      border: "1px solid #ddd",
                      borderRight: "1px solid #ddd",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.parameters}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "left",
                      border: "1px solid #ddd",
                      borderRight: "1px solid #ddd",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.message}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "center",
                      border: "1px solid #ddd",
                      borderRight: "1px solid #ddd",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.confirmedBy}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "center",
                      border: "1px solid #ddd",
                      fontFamily: "Roboto Mono, monospace",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.confirmationTime}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[10, 20, 50, 100]}
          component="div"
          count={sampleData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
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

export default ReportLogScreen;
