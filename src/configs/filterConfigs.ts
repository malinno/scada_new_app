import type { FilterConfig } from "../types/Filter";

// Báo cáo thông số hoạt động
export const operationParametersFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "startDate",
      label: "Ngày bắt đầu",
      type: "date",
      required: true,
      value: "2025-08-08",
    },
    {
      id: "endDate",
      label: "Ngày kết thúc",
      type: "date",
      required: true,
      value: "2025-08-18",
    },
    {
      id: "furnaceName",
      label: "Tên lò",
      type: "select",
      placeholder: "Chọn lò",
      options: [
        { value: "furnace_new", label: "Lò mới" },
        { value: "furnace_old", label: "Lò cũ" },
      ],
    },
  ],
  onFilter: (values) => console.log("Filter Operation Parameters:", values),
  onExport: (values) => console.log("Export Operation Parameters:", values),
  showExport: true,
};

// Báo cáo trạng thái hoạt động theo ngày
export const statusByDayFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "startDate",
      label: "Ngày bắt đầu",
      type: "date",
      required: true,
      value: "2025-08-01",
    },
    {
      id: "endDate",
      label: "Ngày kết thúc",
      type: "date",
      required: true,
      value: "2025-08-18",
    },
    {
      id: "group",
      label: "Nhóm (Khu vực)",
      type: "select",
      placeholder: "Chọn khu vực",
      options: [
        { value: "group1", label: "Khu vực A" },
        { value: "group2", label: "Khu vực B" },
        { value: "group3", label: "Khu vực C" },
        { value: "group4", label: "Khu vực D" },
      ],
    },
  ],
  onFilter: (values) => console.log("Filter Status By Day:", values),
  onExport: (values) => console.log("Export Status By Day:", values),
  showExport: true,
};

// Báo cáo trạng thái hoạt động theo tháng
export const statusByMonthFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "month",
      label: "Tháng",
      type: "month",
      required: true,
      value: "2025-08",
    },
    {
      id: "group",
      label: "Nhóm (Khu vực)",
      type: "select",
      placeholder: "Nhập thông tin",
      options: [
        { value: "group1", label: "Nhóm 1" },
        { value: "group2", label: "Nhóm 2" },
        { value: "group3", label: "Nhóm 3" },
      ],
    },
    {
      id: "furnaceName",
      label: "Tên lò",
      type: "select",
      placeholder: "Chọn lò",
      options: [
        { value: "furnace_new", label: "Lò mới" },
        { value: "furnace_old", label: "Lò cũ" },
      ],
    },
  ],
  onFilter: (values) => console.log("Filter Status By Month:", values),
  onExport: (values) => console.log("Export Status By Month:", values),
  showExport: true,
};

// Báo cáo hiệu suất tổng thể
export const overallEfficiencyFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "startDate",
      label: "Ngày bắt đầu",
      type: "date",
      required: true,
      value: "2025-08-01",
    },
    {
      id: "endDate",
      label: "Ngày kết thúc",
      type: "date",
      required: true,
      value: "2025-08-18",
    },
    {
      id: "furnaceName",
      label: "Tên lò",
      type: "select",
      placeholder: "Chọn lò",
      options: [
        { value: "furnace1", label: "Lò 1" },
        { value: "furnace2", label: "Lò 2" },
        { value: "furnace3", label: "Lò 3" },
        { value: "furnace4", label: "Lò 4" },
        { value: "furnace5", label: "Lò 5" },
      ],
    },
  ],
  onFilter: (values) => console.log("Filter Overall Efficiency:", values),
  onExport: (values) => console.log("Export Overall Efficiency:", values),
  showExport: true,
};

// Nhật ký báo cáo
export const reportLogFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "startDate",
      label: "Ngày bắt đầu",
      type: "date",
      required: true,
      value: "2025-08-01",
    },
    {
      id: "endDate",
      label: "Ngày kết thúc",
      type: "date",
      required: true,
      value: "2025-08-18",
    },
    {
      id: "type",
      label: "Loại",
      type: "select",
      placeholder: "Chọn loại báo cáo",
      options: [
        { value: "type1", label: "Báo cáo sản lượng" },
        { value: "type2", label: "Báo cáo hiệu suất" },
        { value: "type3", label: "Báo cáo trạng thái" },
        { value: "type4", label: "Báo cáo hoạt động" },
      ],
    },
    {
      id: "dataType",
      label: "Loại dữ liệu",
      type: "select",
      placeholder: "Chọn loại dữ liệu",
      options: [
        { value: "data1", label: "Dữ liệu thô" },
        { value: "data2", label: "Dữ liệu đã xử lý" },
        { value: "data3", label: "Dữ liệu tổng hợp" },
      ],
    },
  ],
  onFilter: (values) => console.log("Filter Report Log:", values),
  onExport: (values) => console.log("Export Report Log:", values),
  showExport: true,
};

// Nhật ký hoạt động hệ thống
export const systemActivityLogFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "startDate",
      label: "Ngày bắt đầu",
      type: "date",
      required: true,
      value: "2025-08-01",
    },
    {
      id: "endDate",
      label: "Ngày kết thúc",
      type: "date",
      required: true,
      value: "2025-08-18",
    },
  ],
  onFilter: (values) => console.log("Filter System Activity Log:", values),
  onExport: (values) => console.log("Export System Activity Log:", values),
  showExport: true,
};

// Báo cáo sản lượng theo tháng
export const monthlyProductionFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "month",
      label: "Tháng",
      type: "month",
      required: true,
      value: "2025-08",
    },
  ],
  onFilter: (values) => console.log("Filter Monthly Production:", values),
  onExport: (values) => console.log("Export Monthly Production:", values),
  showExport: true,
};

// Báo cáo sản lượng công nhân theo tháng
export const workerProductionFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "month",
      label: "Tháng",
      type: "month",
      required: true,
      value: "2025-08",
    },
  ],
  onFilter: (values) => console.log("Filter Worker Production:", values),
  onExport: (values) => console.log("Export Worker Production:", values),
  showExport: true,
};

// Báo cáo số lượng máy hoạt động
export const machineActivityFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "startDate",
      label: "Ngày bắt đầu",
      type: "date",
      required: true,
      value: "2025-08-01",
    },
    {
      id: "endDate",
      label: "Ngày kết thúc",
      type: "date",
      required: true,
      value: "2025-08-18",
    },
  ],
  onFilter: (values) => console.log("Filter Machine Activity:", values),
  onExport: (values) => console.log("Export Machine Activity:", values),
  showExport: true,
};

// Báo cáo số máy dừng - chạy
export const machineStatusFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "startDate",
      label: "Ngày bắt đầu",
      type: "date",
      required: true,
      value: "2025-08-01",
    },
    {
      id: "endDate",
      label: "Ngày kết thúc",
      type: "date",
      required: true,
      value: "2025-08-18",
    },
    {
      id: "group",
      label: "Nhóm (Khu vực)",
      type: "select",
      placeholder: "Chọn khu vực",
      options: [
        { value: "group1", label: "Khu vực A" },
        { value: "group2", label: "Khu vực B" },
        { value: "group3", label: "Khu vực C" },
        { value: "group4", label: "Khu vực D" },
      ],
    },
    {
      id: "furnaceName",
      label: "Tên lò",
      type: "select",
      placeholder: "Chọn lò",
      options: [
        { value: "furnace_new", label: "Lò mới" },
        { value: "furnace_old", label: "Lò cũ" },
      ],
    },
  ],
  onFilter: (values) => console.log("Filter Machine Status:", values),
  onExport: (values) => console.log("Export Machine Status:", values),
  showExport: true,
};

// Báo cáo mã lốp
export const tireCodeFilterConfig: FilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "startDate",
      label: "Ngày bắt đầu",
      type: "date",
      required: true,
      value: "2025-08-01",
    },
    {
      id: "endDate",
      label: "Ngày kết thúc",
      type: "date",
      required: true,
      value: "2025-08-18",
    },
    {
      id: "group",
      label: "Nhóm (Khu vực)",
      type: "select",
      placeholder: "Chọn khu vực",
      options: [
        { value: "group1", label: "Khu vực A" },
        { value: "group2", label: "Khu vực B" },
        { value: "group3", label: "Khu vực C" },
        { value: "group4", label: "Khu vực D" },
      ],
    },
    {
      id: "furnaceName",
      label: "Tên lò",
      type: "select",
      placeholder: "Chọn lò",
      options: [
        { value: "furnace_new", label: "Lò mới" },
        { value: "furnace_old", label: "Lò cũ" },
      ],
    },
  ],
  onFilter: (values) => console.log("Filter Tire Code:", values),
  onExport: (values) => console.log("Export Tire Code:", values),
  showExport: true,
};

// Export all configs
export const filterConfigs = {
  operationParameters: operationParametersFilterConfig,
  statusByDay: statusByDayFilterConfig,
  statusByMonth: statusByMonthFilterConfig,
  overallEfficiency: overallEfficiencyFilterConfig,
  reportLog: reportLogFilterConfig,
  systemActivityLog: systemActivityLogFilterConfig,
  monthlyProduction: monthlyProductionFilterConfig,
  workerProduction: workerProductionFilterConfig,
  machineActivity: machineActivityFilterConfig,
  machineStatus: machineStatusFilterConfig,
  tireCode: tireCodeFilterConfig,
};
