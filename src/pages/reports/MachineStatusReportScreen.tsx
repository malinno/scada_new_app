import React from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
} from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { machineStatusFilterConfig } from "../../configs/filterConfigs";

interface ProductionData {
  id: string;
  ovenName: string;
  type: "T" | "P";
  tireCode: string;
  model: string;
  moldNumber: string;
  date1Ca2: {
    target: number;
    actual: number;
    runningTime: string;
    downtime: string;
  };
  date1Ca3: {
    target: number;
    actual: number;
    runningTime: string;
    downtime: string;
  };
  date1Ca1: {
    target: number;
    actual: number;
    runningTime: string;
    downtime: string;
  };
  date2Ca2: {
    target: number;
    actual: number;
    runningTime: string;
    downtime: string;
  };
  date2Ca3: {
    target: number;
    actual: number;
    runningTime: string;
    downtime: string;
  };
}

const MachineStatusReportScreen: React.FC = () => {
  // Sample data based on the image
  const productionData: ProductionData[] = [
    {
      id: "oven001-t",
      ovenName: "Oven001",
      type: "T",
      tireCode: "80/90-14M/C 40P SCT-009/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
      date1Ca3: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
      date1Ca1: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
      date2Ca2: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
      date2Ca3: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
    },
    {
      id: "oven001-p",
      ovenName: "Oven001",
      type: "P",
      tireCode: "80/90-14M/C 40P SCT-009/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
      date1Ca3: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
      date1Ca1: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
      date2Ca2: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
      date2Ca3: {
        target: 43,
        actual: 49,
        runningTime: "06:12:39",
        downtime: "01:47:21",
      },
    },
    {
      id: "oven002-t",
      ovenName: "Oven002",
      type: "T",
      tireCode: "90/90-12 44J MB520/TL(BIMC)",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven002-p",
      ovenName: "Oven002",
      type: "P",
      tireCode: "90/90-12 44J MB520/TL(BIMC)",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven003-t",
      ovenName: "Oven003",
      type: "T",
      tireCode: "80/90-17 50P NR69",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven003-p",
      ovenName: "Oven003",
      type: "P",
      tireCode: "80/90-17 50P NR69",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven004-t",
      ovenName: "Oven004",
      type: "T",
      tireCode: "100/80-16SS530E/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven004-p",
      ovenName: "Oven004",
      type: "P",
      tireCode: "100/80-16SS530E/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven005-t",
      ovenName: "Oven005",
      type: "T",
      tireCode: "80/90-16 M/C 43P SS-560F/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven005-p",
      ovenName: "Oven005",
      type: "P",
      tireCode: "80/90-16 M/C 43P SS-560F/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven006-t",
      ovenName: "Oven006",
      type: "T",
      tireCode: "90/90-14 M/C 46P NR83/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven006-p",
      ovenName: "Oven006",
      type: "P",
      tireCode: "90/90-14 M/C 46P NR83/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven007-t",
      ovenName: "Oven007",
      type: "T",
      tireCode: "80/90-16 M/C 48P NR76/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven007-p",
      ovenName: "Oven007",
      type: "P",
      tireCode: "80/90-16 M/C 48P NR76/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date1Ca1: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca2: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
      date2Ca3: {
        target: 0,
        actual: 0,
        runningTime: "00:00:00",
        downtime: "00:00:00",
      },
    },
    {
      id: "oven008-t",
      ovenName: "Oven008",
      type: "T",
      tireCode: "100/90-10 56J MB48TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
      date1Ca3: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
      date1Ca1: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
      date2Ca2: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
      date2Ca3: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
    },
    {
      id: "oven008-p",
      ovenName: "Oven008",
      type: "P",
      tireCode: "100/80-16SS530E/TL",
      model: "51P",
      moldNumber: "1",
      date1Ca2: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
      date1Ca3: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
      date1Ca1: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
      date2Ca2: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
      date2Ca3: {
        target: 28,
        actual: 22,
        runningTime: "07:38:37",
        downtime: "00:21:23",
      },
    },
  ];

  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(20);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={machineStatusFilterConfig} />

      <Paper sx={{ width: "100%", overflow: "hidden", mt: 2 }}>
        <TableContainer sx={{ height: "75vh" }}>
          <Table
            stickyHeader
            size="small"
            sx={{
              "& .MuiTableCell-root": {
                padding: "4px 6px",
                fontSize: "0.75rem",
              },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell
                  rowSpan={4}
                  colSpan={2}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                    verticalAlign: "middle",
                  }}
                >
                  Tên lò
                </TableCell>
                <TableCell
                  rowSpan={4}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                    verticalAlign: "middle",
                  }}
                >
                  Mã lốp
                </TableCell>
                <TableCell
                  rowSpan={4}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                    verticalAlign: "middle",
                  }}
                >
                  Kiểu
                </TableCell>
                <TableCell
                  rowSpan={4}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                    verticalAlign: "middle",
                  }}
                >
                  Số khuôn
                </TableCell>
                <TableCell
                  colSpan={12}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  01/08/2025
                </TableCell>
                <TableCell
                  colSpan={8}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  02/08/2
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell
                  colSpan={12}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Sản lượng
                </TableCell>
                <TableCell
                  colSpan={8}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Sản lượng
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell
                  colSpan={4}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Ca 2
                </TableCell>
                <TableCell
                  colSpan={4}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Ca 3
                </TableCell>
                <TableCell
                  colSpan={4}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Ca 1
                </TableCell>
                <TableCell
                  colSpan={4}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Ca 2
                </TableCell>
                <TableCell
                  colSpan={4}
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Ca 3
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Thực tế
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG chạy
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG dừng
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Thực tế
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG chạy
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG dừng
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Thực tế
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG chạy
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG dừng
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Thực tế
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG chạy
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG dừng
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Thực tế
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG chạy
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#f5f5f5",
                    fontWeight: "bold",
                    textAlign: "center",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  TG dừng
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(() => {
                const groupedData = productionData.reduce((acc, row) => {
                  if (!acc[row.ovenName]) {
                    acc[row.ovenName] = [];
                  }
                  acc[row.ovenName].push(row);
                  return acc;
                }, {} as Record<string, ProductionData[]>);

                const currentPageData = Object.values(groupedData)
                  .flat()
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

                return currentPageData.map((row) => {
                  const ovenRows = groupedData[row.ovenName];
                  const isFirstRowOfOven = ovenRows.indexOf(row) === 0;
                  const rowSpan = ovenRows.length;

                  return (
                    <TableRow key={row.id}>
                      {isFirstRowOfOven && (
                        <TableCell
                          rowSpan={rowSpan}
                          sx={{
                            border: "1px solid #e0e0e0",
                            textAlign: "center",
                            verticalAlign: "middle",
                            backgroundColor: "#f9f9f9",
                            fontWeight: "bold",
                          }}
                        >
                          {row.ovenName}
                        </TableCell>
                      )}
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "center",
                          fontWeight: "bold",
                        }}
                      >
                        {row.type}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "left",
                        }}
                      >
                        {row.tireCode}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "left",
                        }}
                      >
                        {row.model}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "left",
                        }}
                      >
                        {row.moldNumber}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca2.target}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca2.actual}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca2.runningTime}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca2.downtime}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca3.target}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca3.actual}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca3.runningTime}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca3.downtime}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca1.target}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca1.actual}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca1.runningTime}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date1Ca1.downtime}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date2Ca2.target}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date2Ca2.actual}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date2Ca2.runningTime}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date2Ca2.downtime}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date2Ca3.target}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date2Ca3.actual}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date2Ca3.runningTime}
                      </TableCell>
                      <TableCell
                        sx={{
                          border: "1px solid #e0e0e0",
                          textAlign: "right",
                        }}
                      >
                        {row.date2Ca3.downtime}
                      </TableCell>
                    </TableRow>
                  );
                });
              })()}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 20, 25]}
          component="div"
          count={productionData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
    </Box>
  );
};

export default MachineStatusReportScreen;
