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
  Chip,
} from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { operationParametersFilterConfig } from "../../configs/filterConfigs";

interface OperationData {
  id: number;
  time: string;
  machineStatus: "Chạy" | "Dừng" | "Lỗi" | "Tắt máy";
  leftData: {
    internalTemp: number;
    moldTemp: number;
    pressure1: number;
    pressure2: number;
    production: number;
  };
  rightData: {
    internalTemp: number;
    moldTemp: number;
    pressure1: number;
    pressure2: number;
    production: number;
  };
}

const OperationParametersReportScreen: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  // Sample data - replace with actual data from API
  const sampleData: OperationData[] = Array.from(
    { length: 83 },
    (_, index) => ({
      id: index + 1,
      time: `08/08/2025 ${String(8 + (index % 8)).padStart(2, "0")}:${String(
        (index * 30) % 60
      ).padStart(2, "0")}:00`,
      machineStatus: (["Chạy", "Dừng", "Lỗi", "Tắt máy"] as const)[index % 4],
      leftData: {
        internalTemp: 80.0,
        moldTemp: 80.0,
        pressure1: 1.23,
        pressure2: 1.23,
        production: 1.123,
      },
      rightData: {
        internalTemp: 80.0,
        moldTemp: 80.0,
        pressure1: 1.23,
        pressure2: 1.23,
        production: 1.123,
      },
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Chạy":
        return "success";
      case "Dừng":
        return "warning";
      case "Lỗi":
        return "error";
      case "Tắt máy":
        return "default";
      default:
        return "default";
    }
  };

  const paginatedData = sampleData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={operationParametersFilterConfig} />

      <Paper sx={{ mt: 2, overflow: "hidden" }}>
        <TableContainer>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell
                  rowSpan={2}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 50,
                    py: 1,
                    fontSize: "0.875rem",
                    verticalAlign: "middle",
                    border: "1px solid #ddd",
                  }}
                >
                  STT
                </TableCell>
                <TableCell
                  rowSpan={2}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 130,
                    py: 1,
                    fontSize: "0.875rem",
                    verticalAlign: "middle",
                    border: "1px solid #ddd",
                  }}
                >
                  Thời gian
                </TableCell>
                <TableCell
                  rowSpan={2}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 100,
                    py: 1,
                    fontSize: "0.875rem",
                    verticalAlign: "middle",
                    border: "1px solid #ddd",
                  }}
                >
                  Trạng thái máy
                </TableCell>
                <TableCell
                  colSpan={5}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #ddd",
                    py: 1,
                    fontSize: "0.875rem",
                  }}
                >
                  Trái
                </TableCell>
                <TableCell
                  colSpan={5}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #ddd",
                    py: 1,
                    fontSize: "0.875rem",
                  }}
                >
                  Phải
                </TableCell>
              </TableRow>
              <TableRow>
                {/* Trái columns */}
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",
                    py: 0.5,
                    px: 1,
                  }}
                >
                  Nhiệt độ nội áp (°C)
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",
                    py: 0.5,
                    px: 1,
                  }}
                >
                  Nhiệt độ khuôn (°C)
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",
                    py: 0.5,
                    px: 1,
                  }}
                >
                  Áp suất 1 (Pa)
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",
                    py: 0.5,
                    px: 1,
                  }}
                >
                  Áp suất 2 (Pa)
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",
                    py: 0.5,
                    px: 1,
                  }}
                >
                  Sản lượng
                </TableCell>

                {/* Phải columns */}
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",
                    py: 0.5,
                    px: 1,
                  }}
                >
                  Nhiệt độ nội áp (°C)
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",
                    py: 0.5,
                    px: 1,
                  }}
                >
                  Nhiệt độ khuôn (°C)
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",
                    py: 0.5,
                    px: 1,
                  }}
                >
                  Áp suất 1 (Pa)
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",
                    py: 0.5,
                    px: 1,
                  }}
                >
                  Áp suất 2 (Pa)
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    border: "1px solid #ddd",

                    py: 0.5,
                    px: 1,
                  }}
                >
                  Sản lượng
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

                      fontFamily: "monospace",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.time}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "center",
                      border: "1px solid #ddd",

                      py: 0.5,
                      px: 1,
                    }}
                  >
                    <Chip
                      label={row.machineStatus}
                      color={getStatusColor(row.machineStatus) as any}
                      size="small"
                      variant="filled"
                      sx={{ fontSize: "0.75rem", height: 20 }}
                    />
                  </TableCell>

                  {/* Trái data */}
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",

                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.leftData.internalTemp}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.leftData.moldTemp}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.leftData.pressure1}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.leftData.pressure2}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.leftData.production}
                  </TableCell>

                  {/* Phải data */}
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.rightData.internalTemp}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.rightData.moldTemp}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.rightData.pressure1}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.rightData.pressure2}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      border: "1px solid #ddd",
                      backgroundColor: "#fff",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                    }}
                  >
                    {row.rightData.production}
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

export default OperationParametersReportScreen;
