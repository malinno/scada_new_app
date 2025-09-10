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
} from "@mui/material";
import FilterWrapper from "../../components/common/FilterWrapper";
import { workerProductionFilterConfig } from "../../configs/filterConfigs";

// Dữ liệu mẫu cho báo cáo sản xuất công nhân
const sampleData = [
  {
    worker: "INOUE",
    rowSpan: 10,
    items: [
      {
        tireCode1: "120/80-16 M/C 60P SS-530R/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
      {
        tireCode1: "120/80-16 M/C 60P SS-530R/TL (SNI)",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
      {
        tireCode1: "100/80-16SS530E/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
      {
        tireCode1: "130/70-13 M/C 62P SCT 007/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
      {
        tireCode1: "130/70-13 M/C 63P SCT-007/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
      {
        tireCode1: "90/100-16 M/C 51P GP-22 Z",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
      {
        tireCode1: "100/90-14 M/C 57P SS-560R/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
      {
        tireCode1: "90/90-14 M/C 46P NR83/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
      {
        tireCode1: "70/90-17 38P NR69",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
      {
        tireCode1: "120/70-14 M/C 61P SCT-007/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
    ],
  },
  {
    worker: "25260",
    rowSpan: 1,
    items: [
      {
        tireCode1: "110/70-14 M/C 56P NR82",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
    ],
  },
  {
    worker: "OP-01",
    rowSpan: 1,
    items: [
      {
        tireCode1: "120/80-16 M/C 60P SS-530R/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
    ],
  },
  {
    worker: "2625",
    rowSpan: 1,
    items: [
      {
        tireCode1: "120/80-16 M/C 60P SS-530R/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
    ],
  },
  {
    worker: "OP-25260",
    rowSpan: 1,
    items: [
      {
        tireCode1: "120/80-16 M/C 60P SS-530R/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
    ],
  },
  {
    worker: "OP-30",
    rowSpan: 1,
    items: [
      {
        tireCode1: "120/80-16 M/C 60P SS-530R/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
    ],
  },
  {
    worker: "Op-25260",
    rowSpan: 1,
    items: [
      {
        tireCode1: "120/80-16 M/C 60P SS-530R/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
    ],
  },
  {
    worker: "OP-04",
    rowSpan: 1,
    items: [
      {
        tireCode1: "120/80-16 M/C 60P SS-530R/TL",
        target1: 130,
        actual1: 67,
        ovenName1: "OVEN092",
        tireCode2: "120/80-16 M/C 60P SS-530R/TL",
        target2: 130,
        actual2: 67,
        ovenName2: "OVEN092",
        tireCode3: "120/80-16 M/C 60P SS-530R/TL",
        target3: 130,
        actual3: 67,
        ovenName3: "OVEN092",
        code: "120/80-16 M/C 60P",
      },
    ],
  },
];

const WorkerProductionReportScreen: React.FC = () => {
  return (
    <Box sx={{ p: 2 }}>
      <FilterWrapper config={workerProductionFilterConfig} />

      <Paper sx={{ mt: 2, overflow: "auto", height: "80vh" }}>
        <TableContainer>
          <Table sx={{ minWidth: 1200 }}>
            <TableHead>
              {/* Header với ngày tháng */}
              <TableRow>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                ></TableCell>
                <TableCell
                  colSpan={4}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  01/08/2025
                </TableCell>
                <TableCell
                  colSpan={4}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  01/08/2025
                </TableCell>
                <TableCell
                  colSpan={4}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  01/08/2025
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                ></TableCell>
              </TableRow>

              {/* Header với tên cột */}
              <TableRow>
                <TableCell
                  rowSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Công nhân
                </TableCell>
                <TableCell
                  rowSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Mã lốp
                </TableCell>
                <TableCell
                  colSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Sản lượng
                </TableCell>
                <TableCell
                  rowSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Tên lò
                </TableCell>
                <TableCell
                  rowSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Mã lốp
                </TableCell>
                <TableCell
                  colSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Sản lượng
                </TableCell>
                <TableCell
                  rowSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Tên lò
                </TableCell>
                <TableCell
                  rowSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Mã lốp
                </TableCell>
                <TableCell
                  colSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Sản lượng
                </TableCell>
                <TableCell
                  rowSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Tên lò
                </TableCell>
                <TableCell
                  rowSpan={2}
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Mã
                </TableCell>
              </TableRow>

              {/* Sub-header cho Sản lượng */}
              <TableRow>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Thực tế
                </TableCell>

                <TableCell
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Thực tế
                </TableCell>

                <TableCell
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Mục tiêu
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #ddd",
                  }}
                >
                  Thực tế
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {sampleData.map((workerGroup, groupIndex) =>
                workerGroup.items.map((item, itemIndex) => (
                  <TableRow key={`${groupIndex}-${itemIndex}`}>
                    {/* Cột Công nhân với merge cells */}
                    {itemIndex === 0 ? (
                      <TableCell
                        rowSpan={workerGroup.rowSpan}
                        sx={{
                          border: "1px solid #ddd",
                          textAlign: "left",
                          verticalAlign: "top",
                        }}
                      >
                        {workerGroup.worker}
                      </TableCell>
                    ) : null}

                    {/* Khối dữ liệu 1 */}
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "left",
                      }}
                    >
                      {item.tireCode1}
                    </TableCell>
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "right",
                      }}
                    >
                      {item.target1}
                    </TableCell>
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "right",
                      }}
                    >
                      {item.actual1}
                    </TableCell>
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "left",
                      }}
                    >
                      {item.ovenName1}
                    </TableCell>

                    {/* Khối dữ liệu 2 */}
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "left",
                      }}
                    >
                      {item.tireCode2}
                    </TableCell>
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "right",
                      }}
                    >
                      {item.target2}
                    </TableCell>
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "right",
                      }}
                    >
                      {item.actual2}
                    </TableCell>
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "left",
                      }}
                    >
                      {item.ovenName2}
                    </TableCell>

                    {/* Khối dữ liệu 3 */}
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "left",
                      }}
                    >
                      {item.tireCode3}
                    </TableCell>
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "right",
                      }}
                    >
                      {item.target3}
                    </TableCell>
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "right",
                      }}
                    >
                      {item.actual3}
                    </TableCell>
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "left",
                      }}
                    >
                      {item.ovenName3}
                    </TableCell>

                    {/* Cột Mã */}
                    <TableCell
                      sx={{
                        border: "1px solid #ddd",
                        textAlign: "left",
                      }}
                    >
                      {item.code}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default WorkerProductionReportScreen;
