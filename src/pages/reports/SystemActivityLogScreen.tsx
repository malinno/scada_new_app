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
  Link,
} from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { systemActivityLogFilterConfig } from "../../configs/filterConfigs";

interface SystemActivityData {
  id: number;
  dataType: "Lò nhiệt" | "Đèn";
  actionType: "Thêm mới" | "Cập nhật" | "Xóa";
  content: string;
  performer: string;
  time: string;
}

const SystemActivityLogScreen: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  // Sample data - replace with actual data from API
  const sampleData: SystemActivityData[] = Array.from(
    { length: 83 },
    (_, index) => {
      const dataType = (["Lò nhiệt", "Đèn"] as const)[index % 2];
      const itemName = dataType === "Lò nhiệt" ? "Oven 001" : "Đèn 1";
      const actionType = "Thêm mới";
      const content = `Thêm mới ${
        dataType === "Lò nhiệt" ? "lò nhiệt" : "đèn"
      } ${itemName}`;

      return {
        id: index + 1,
        dataType,
        actionType,
        content,
        performer: "Nguyễn Văn A",
        time: `08/08/2025 ${String(8 + (index % 8)).padStart(2, "0")}:${String(
          (index * 45) % 60
        ).padStart(2, "0")}:00`,
      };
    }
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

  const renderContent = (content: string) => {
    const parts = content.split(/(Oven 001|Đèn 1)/);
    return parts.map((part, index) => {
      if (part === "Oven 001" || part === "Đèn 1") {
        return (
          <Link
            key={index}
            href="#"
            sx={{
              color: "primary.main",
              textDecoration: "none",
              "&:hover": {
                textDecoration: "underline",
              },
            }}
          >
            {part}
          </Link>
        );
      }
      return part;
    });
  };

  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={systemActivityLogFilterConfig} />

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
                    minWidth: 40,
                    width: 50,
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
                    minWidth: 120,
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  Loại dữ liệu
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
                  Loại thao tác
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    minWidth: 300,
                    width: "40%",
                    py: 1,
                    fontSize: "0.875rem",
                    border: "1px solid #ddd",
                    borderRight: "1px solid #ddd",
                  }}
                >
                  Nội dung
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
                  Người thao tác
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
                  Thời gian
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
                      minWidth: 40,
                      width: 50,
                    }}
                  >
                    {row.id}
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
                    {row.dataType}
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
                    {row.actionType}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "left",
                      border: "1px solid #ddd",
                      borderRight: "1px solid #ddd",
                      py: 0.5,
                      px: 1,
                      fontSize: "0.75rem",
                      minWidth: 300,
                      width: "40%",
                    }}
                  >
                    {renderContent(row.content)}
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
                    {row.performer}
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
                    {row.time}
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

export default SystemActivityLogScreen;
