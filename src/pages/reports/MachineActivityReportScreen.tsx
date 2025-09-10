import React from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { machineActivityFilterConfig } from "../../configs/filterConfigs";

// Dữ liệu mẫu cho bảng số lượng máy
const machineData = [
  {
    date: "01/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "02/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "03/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "04/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "05/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "06/08/2025",
    ca2: { target: 83, actual: 67 },
    ca3: { target: 83, actual: 67 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "07/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "08/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "09/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "10/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "11/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "12/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "13/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "14/08/2025",
    ca2: { target: 83, actual: 67 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "15/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "16/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 1 },
    ca1: { target: 83, actual: 1 },
  },
  {
    date: "17/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
  {
    date: "18/08/2025",
    ca2: { target: 83, actual: 83 },
    ca3: { target: 83, actual: 83 },
    ca1: { target: 83, actual: 83 },
  },
];

const MachineActivityReportScreen: React.FC = () => {
  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={machineActivityFilterConfig} />

      <Paper sx={{ mt: 2, overflow: "hidden" }}>
        <TableContainer>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell
                  rowSpan={3}
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    verticalAlign: "middle",
                    minWidth: 120,
                    py: 1,
                  }}
                >
                  Ngày
                </TableCell>
                <TableCell
                  colSpan={6}
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderLeft: 1,
                    borderColor: "divider",
                    py: 1,
                  }}
                >
                  Số lượng máy
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell
                  colSpan={2}
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderLeft: 1,
                    borderRight: 1,
                    borderColor: "divider",
                    py: 0.5,
                  }}
                >
                  Ca 2
                </TableCell>
                <TableCell
                  colSpan={2}
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderLeft: 1,
                    borderRight: 1,
                    borderColor: "divider",
                    py: 0.5,
                  }}
                >
                  Ca 3
                </TableCell>
                <TableCell
                  colSpan={2}
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderLeft: 1,
                    borderColor: "divider",
                    py: 0.5,
                  }}
                >
                  Ca 1
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderLeft: 1,
                    borderRight: 1,
                    borderColor: "divider",
                    py: 0.5,
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderRight: 1,
                    borderColor: "divider",
                    py: 0.5,
                  }}
                >
                  Thực tế
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderLeft: 1,
                    borderRight: 1,
                    borderColor: "divider",
                    py: 0.5,
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderRight: 1,
                    borderColor: "divider",
                    py: 0.5,
                  }}
                >
                  Thực tế
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderLeft: 1,
                    borderRight: 1,
                    borderColor: "divider",
                    py: 0.5,
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f5f5f5",
                    textAlign: "center",
                    borderColor: "divider",
                    py: 0.5,
                  }}
                >
                  Thực tế
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {machineData.map((row, index) => (
                <TableRow key={index} hover>
                  <TableCell
                    sx={{
                      fontWeight: "medium",
                      textAlign: "left",
                      backgroundColor: index % 2 === 0 ? "#fafafa" : "white",
                    }}
                  >
                    {row.date}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      backgroundColor: index % 2 === 0 ? "#fafafa" : "white",
                      borderLeft: 1,
                      borderRight: 1,
                      borderColor: "divider",
                    }}
                  >
                    {row.ca2.target}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      backgroundColor: index % 2 === 0 ? "#fafafa" : "white",
                      borderRight: 1,
                      borderColor: "divider",
                    }}
                  >
                    {row.ca2.actual}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      backgroundColor: index % 2 === 0 ? "#fafafa" : "white",
                      borderLeft: 1,
                      borderRight: 1,
                      borderColor: "divider",
                    }}
                  >
                    {row.ca3.target}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      backgroundColor: index % 2 === 0 ? "#fafafa" : "white",
                      borderRight: 1,
                      borderColor: "divider",
                    }}
                  >
                    {row.ca3.actual}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      backgroundColor: index % 2 === 0 ? "#fafafa" : "white",
                      borderLeft: 1,
                      borderRight: 1,
                      borderColor: "divider",
                    }}
                  >
                    {row.ca1.target}
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "right",
                      backgroundColor: index % 2 === 0 ? "#fafafa" : "white",
                      borderColor: "divider",
                    }}
                  >
                    {row.ca1.actual}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default MachineActivityReportScreen;
