export interface OvenData {
  id: number;
  name: string;
  isNewSystemVersion: boolean;
  dateChanged: string;
  operatorName: string;
  workshopId: number;
  workshopName: string;
  cycleTime: number;
  target: number;
  actual: number;
  ok: number;
  ng: number;
  progress: number;
  right: {
    intTemp: number;
    platTemp: number;
    pressure1: number;
    pressure2: number;
    cycleTime: number;
    code: string;
  };
  left: {
    intTemp: number;
    platTemp: number;
    pressure1: number;
    pressure2: number;
    cycleTime: number;
    code: string;
  };
}

// Type definition cho MSG_MACHINE_DATA_LIST từ SignalR
export interface MachineDataListItem {
  id: number;
  ovenNo: string;
  name: string;
  left: {
    status: number; // Trạng thái sử dụng khuôn
    statusName: string; // Trạng thái sử dụng khuôn
    intTemp: number; // Nhiệt độ nội áp oC
    platTemp: number; // Nhiệt độ khuôn oC
    pressure1: number; // Áp suất MPa
    pressure2: number; // Áp suất MPa
    code: string | null; // Mã sản phẩm
    cycleTime: number | null; // Số CT của mã
    step: number; // Step chạy
    stepTime: number; // Thời gian cài đặt step (Tính theo s)
    actualStepTime: number; // T/G step chạy thực tế (Tính theo s)
  };
  right: {
    status: number; // Trạng thái sử dụng khuôn
    statusName: string; // Trạng thái sử dụng khuôn
    intTemp: number; // Nhiệt độ nội áp oC
    platTemp: number; // Nhiệt độ khuôn oC
    pressure1: number; // Áp suất MPa
    pressure2: number; // Áp suất MPa
    code: string | null; // Mã sản phẩm
    cycleTime: number | null; // Số CT của mã
    step: number; // Step chạy
    stepTime: number; // Thời gian cài đặt step (Tính theo s)
    actualStepTime: number; // T/G step chạy thực tế (Tính theo s)
  };
}
