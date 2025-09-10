import type { MenuItem } from "../types/Menu";

export const menuConfig: MenuItem[] = [
  {
    label: "Dashboard",
    children: [
      { path: "/", label: "Dashboard", icon: "Dashboard" },
      { path: "/andon", label: "Andon", icon: "Dashboard" },
    ],
  },
  {
    label: "Layout",
    path: "/layout",
    children: [],
  },
  {
    label: "Cảnh báo",
    children: [
      {
        path: "/alert-condition",
        label: "Điều kiện cảnh báo",
        icon: "Warning",
      },
      { path: "/alert-setting", label: "Cài đặt cảnh báo", icon: "Settings" },
    ],
  },
  {
    label: "Danh mục",
    children: [
      { path: "/furnace", label: "Quản lý lò nhiệt", icon: "ListAlt" },
      { path: "/light", label: "Quản lý đèn", icon: "ListAlt" },
    ],
  },
  {
    label: "Báo cáo",
    children: [
      {
        path: "/report-1",
        label: "Báo cáo thông số hoạt động",
        icon: "Assessment",
      },
      {
        label: "Báo cáo trạng thái hoạt động",
        icon: "Assessment",
        children: [
          {
            path: "/report-2",
            label: "Theo ngày",
            icon: "CalendarToday",
          },
          {
            path: "/report-3",
            label: "Theo tháng",
            icon: "CalendarMonth",
          },
        ],
      },
      {
        path: "/report-4",
        label: "Báo cáo hiệu suất tổng thể",
        icon: "Assessment",
      },
      { path: "/report-5", label: "Nhật ký cảnh báo", icon: "Assessment" },
      {
        path: "/report-6",
        label: "Nhật ký hoạt động hệ thống",
        icon: "Assessment",
      },
      {
        path: "/report-7",
        label: "Báo cáo sản lượng theo tháng",
        icon: "Assessment",
      },
      {
        path: "/report-8",
        label: "Báo cáo sản lượng công nhân theo tháng",
        icon: "Assessment",
      },
      {
        path: "/report-9",
        label: "Báo cáo số lượng máy hoạt động",
        icon: "Assessment",
      },
      {
        path: "/report-10",
        label: "Báo cáo số máy dừng - chạy",
        icon: "Assessment",
      },
      {
        path: "/report-11",
        label: "Báo cáo mã lốp",
        icon: "Assessment",
      },
    ],
  },
];
