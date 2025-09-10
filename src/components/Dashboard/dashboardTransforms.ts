import type { DashboardOverviewItem } from "../../api";
import type { MachineDataListItem } from "../../types/OvenData";

export type CommonRow = {
  id: number;
  oven: string;
  workshopId: number; // Thêm workshopId

  // Trái
  maHangTrai: string;
  nhietDoNoiApTrai: number;
  nhietDoKhuonTrai: number;
  apSuat1Trai: number;
  apSuat2Trai: number;

  // Phải
  maHangPhai: string;
  nhietDoNoiApPhai: number;
  nhietDoKhuonPhai: number;
  apSuat1Phai: number;
  apSuat2Phai: number;

  // Hàng cuối
  soCt: number;
  slMucTieu: number;
  slThucTe: number;

  // Thêm cho bảng
  ok: number;
  ng: number;
  percent: number;

  // Thêm cho MSG_MACHINE_DATA_LIST
  leftStatus?: number;
  leftStatusName?: string;
  leftStep?: number;
  leftStepTime?: number;
  leftActualStepTime?: number;
  rightStatus?: number;
  rightStatusName?: string;
  rightStep?: number;
  rightStepTime?: number;
  rightActualStepTime?: number;
};

export function mapOverviewItemToRow(item: DashboardOverviewItem): CommonRow {
  return {
    id: item.id,
    oven: item.name ?? "",
    workshopId: item.workshopId, // Thêm workshopId

    // trái
    maHangTrai: item.left?.code ?? "N/A",
    nhietDoNoiApTrai: item.left?.intTemp ?? 0,
    nhietDoKhuonTrai: item.left?.platTemp ?? 0,
    apSuat1Trai: item.left?.pressure1 ?? 0,
    apSuat2Trai: item.left?.pressure2 ?? 0,

    // phải
    maHangPhai: item.right?.code ?? "N/A",
    nhietDoNoiApPhai: item.right?.intTemp ?? 0,
    nhietDoKhuonPhai: item.right?.platTemp ?? 0,
    apSuat1Phai: item.right?.pressure1 ?? 0,
    apSuat2Phai: item.right?.pressure2 ?? 0,

    // hàng cuối
    soCt: item.cycleTime ?? 0,
    slMucTieu: item.target ?? 0,
    slThucTe: item.actual ?? 0,

    // cho bảng
    ok: item.ok ?? 0,
    ng: item.ng ?? 0,
    percent: item.progress ?? 0,
  };
}

// Transform function cho MSG_MACHINE_DATA_LIST
export function mapMachineDataListItemToRow(item: MachineDataListItem): CommonRow {
  return {
    id: item.id,
    oven: item.name ?? "",
    workshopId: 0, // MSG_MACHINE_DATA_LIST không có workshopId, có thể cần thêm logic để xác định

    // Trái - Sử dụng dữ liệu từ left
    maHangTrai: item.left?.code ?? "N/A",
    nhietDoNoiApTrai: item.left?.intTemp ?? 0,
    nhietDoKhuonTrai: item.left?.platTemp ?? 0,
    apSuat1Trai: item.left?.pressure1 ?? 0,
    apSuat2Trai: item.left?.pressure2 ?? 0,

    // Phải - Sử dụng dữ liệu từ right
    maHangPhai: item.right?.code ?? "N/A",
    nhietDoNoiApPhai: item.right?.intTemp ?? 0,
    nhietDoKhuonPhai: item.right?.platTemp ?? 0,
    apSuat1Phai: item.right?.pressure1 ?? 0,
    apSuat2Phai: item.right?.pressure2 ?? 0,

    // Hàng cuối - Sử dụng cycleTime từ left hoặc right
    soCt: item.left?.cycleTime ?? item.right?.cycleTime ?? 0,
    slMucTieu: 0, // MSG_MACHINE_DATA_LIST không có thông tin này
    slThucTe: 0, // MSG_MACHINE_DATA_LIST không có thông tin này

    // Cho bảng - Đặt giá trị mặc định
    ok: 0,
    ng: 0,
    percent: 0,

    // Thông tin từ MSG_MACHINE_DATA_LIST
    leftStatus: item.left?.status,
    leftStatusName: item.left?.statusName,
    leftStep: item.left?.step,
    leftStepTime: item.left?.stepTime,
    leftActualStepTime: item.left?.actualStepTime,
    rightStatus: item.right?.status,
    rightStatusName: item.right?.statusName,
    rightStep: item.right?.step,
    rightStepTime: item.right?.stepTime,
    rightActualStepTime: item.right?.actualStepTime,
  };
}
