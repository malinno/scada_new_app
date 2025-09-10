import api, { setAuthTokens } from "../libs/axiosClient";

export type LoginRequest = {
  accountName: string;
  password: string;
};

export type AuthResponse = {
  id: string;
  dateIssued: string;
  token: string;
  refreshToken: string;
  tokenExpirationTime: number; // seconds
};

export type Workshop = {
  id: number;
  name: string;
  workshopNo: string;
  description: string | null;
};

export type DashboardOverviewItem = {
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
};

export type DashboardOverview = DashboardOverviewItem[];
/** --- Thêm type dữ liệu trend (tùy backend, có thể sửa tiếp) --- */
export type OvenTrendPoint = {
  dateChanged: string;
  left: {
    intTemp: number;
    platTemp: number;
    pressure1: number;
    pressure2: number;
  };
  right: {
    intTemp: number;
    platTemp: number;
    pressure1: number;
    pressure2: number;
  };
};
export type OvenTrend =
  | OvenTrendPoint[]
  | { id: number; data: OvenTrendPoint[] };

/** --- Type cho layout data --- */
export type LayoutItem = {
  id: number;
  workshopId: number;
  workshopName: string;
  ovenNo: string;
  priorityStatus: number;
  color: string;
  colorBase: string;
};

export type LayoutData = LayoutItem[];

/** --- Type cho Andon data --- */
export type AndonMachine = {
  id: number;
  workshopId: number;
  workshopName: string;
  ovenNo: string;
  priorityStatus: number;
  color: string;
  colorBase: string;
};

export type AndonData = AndonMachine[];

/** --- Type cho Oven data --- */
export type Oven = {
  id: number;
  dateAdded: string;
  ovenNo: string;
  name: string;
  workshopId: number;
  sortID: number;
  x: number;
  y: number;
  connectEnabled: boolean;
  calibId: number;
  swCalibEnabled: boolean;
  tempLimitEnabled: boolean;
  platTempMin: number;
  platTempMax: number;
  inTempMax: number;
  alertMessage: string | null;
  isNewVersion: boolean;
};

export type OvensData = Oven[];

/** --- Type cho Pipe data --- */
export type Pipe = {
  id: number;
  description: string;
};

export type PipesData = Pipe[];

/** --- Type cho Alert Settings --- */
export type AlertSettings = {
  id: number;
  isSendLineMessage: boolean;
  lineAccount: string | null;
  linePassword: string | null;
  isSendZaloMessage: boolean;
  zaloAccount: string | null;
  zaloPassword: string | null;
  isSendEmail: boolean;
  emailAddress: string | null;
  isControlDevices: boolean;
};

/** --- Type cho Alert Conditions --- */
export type AlertCondition = {
  id: number;
  typeId: number;
  objectId: number;
  property: string;
  operator: string;
  value: number;
  group: number;
  atLeast: number;
};

export type AlertConditions = AlertCondition[];

/** --- Type cho Signal Tower data --- */
export type SignalTowerExData = {
  ip: string;
  port: number;
  username: string;
  password: string;
  topic: string;
  com: string;
  baudRate: number;
  mqtt: string;
};

export type SignalTower = {
  id: number;
  typeId: number;
  typeName: string;
  providerId: number;
  providerName: string;
  uuid: string;
  name: string;
  status: boolean;
  statusName: string;
  description: string;
  exData: SignalTowerExData;
};

export type SignalTowersData = SignalTower[];

/** --- Các giá trị range hợp lệ cho dropdown --- */
export const VALID_TREND_RANGES = [
  15, 20, 25, 30, 35, 40, 45, 50, 55, 60,
] as const;
type ValidTrendRange = (typeof VALID_TREND_RANGES)[number];

/** --- Helper: chuẩn hóa range về giá trị hợp lệ, mặc định 15 --- */
function normalizeTrendRange(range?: number | string | null): ValidTrendRange {
  let n = 15;
  if (typeof range === "string") {
    const parsed = parseInt(range, 10);
    if (!Number.isNaN(parsed)) n = parsed;
  } else if (typeof range === "number") {
    n = range;
  }
  return (
    VALID_TREND_RANGES.includes(n as ValidTrendRange) ? n : 15
  ) as ValidTrendRange;
}
export const AuthApi = {
  login: (payload: LoginRequest) =>
    api.post<AuthResponse>(
      "/Auth/login",
      payload
    ) as unknown as Promise<AuthResponse>,
  refresh: (refreshToken: string) =>
    api.post<AuthResponse>("/Auth/refresh", {
      refreshToken,
    }) as unknown as Promise<AuthResponse>,
  logout: () => api.post("/Auth/logout"),
};

export const WorkshopApi = {
  getWorkshops: async () => {
    try {
      const result = (await api.get<Workshop[]>(
        "/workshops"
      )) as unknown as Workshop[];
      // Đảm bảo result là array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;
    } catch (error) {
      throw error;
    }
  },
};

export const DashboardApi = {
  getOverview: async (id: number) => {
    try {
      const result = (await api.get<DashboardOverview>(
        `/dashboards/overview/${id}`
      )) as unknown as DashboardOverview;

      return result;
    } catch (error) {
      throw error;
    }
  },
  getOvenTrend: async (ovenId: number, range?: number | string) => {
    try {
      const normalizedRange = normalizeTrendRange(range);
      const url = `/dashboards/ovens/${ovenId}/trend/${normalizedRange}`;

      const result = await api.get<OvenTrend>(url);

      return result as unknown as OvenTrend;
    } catch (error) {
      throw error;
    }
  },
  getLayout: () =>
    api.get<LayoutData>(`/dashboards/layout`) as unknown as Promise<LayoutData>,
  getAndonMachines: (workshopId: number) =>
    api.get<AndonData>(
      `/dashboards/andon/workshop/${workshopId}`
    ) as unknown as Promise<AndonData>,
  getOvens: async () => {
    try {
      const result = (await api.get<OvensData>(
        "/ovens"
      )) as unknown as OvensData;

      // Đảm bảo result là array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;
    } catch (error) {
      throw error;
    }
  },
  searchOvens: async (params: {
    ovenNo?: string;
    isNewVersion?: boolean;
    sectionId?: number;
  }) => {
    try {
      const searchParams = new URLSearchParams();

      if (params.ovenNo) {
        searchParams.append("ovenNo", params.ovenNo);
      }
      if (params.isNewVersion !== undefined) {
        searchParams.append("isNewVersion", params.isNewVersion.toString());
      }
      if (params.sectionId) {
        searchParams.append("sectionId", params.sectionId.toString());
      }

      const result = (await api.get<OvensData>(
        `/ovens/search?${searchParams.toString()}`
      )) as unknown as OvensData;

      // Đảm bảo result là array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;
    } catch (error) {
      throw error;
    }
  },
  createOven: async (ovenData: {
    ovenNo: string;
    name: string;
    isNewVersion: boolean;
    workshopId: number;
    sortID: number;
    x?: number;
    y?: number;
    connectEnabled?: boolean;
    calibId?: number;
    swCalibEnabled?: boolean;
    tempLimitEnabled?: boolean;
    platTempMin?: number;
    platTempMax?: number;
    inTempMax?: number;
    alertMessage?: string | null;
  }) => {
    try {
      const result = (await api.post<Oven>("/ovens", {
        id: 0,
        dateAdded: new Date().toISOString(),
        ovenNo: ovenData.ovenNo,
        name: ovenData.name,
        workshopId: ovenData.workshopId,
        sortID: ovenData.sortID,
        x: ovenData.x ?? 0,
        y: ovenData.y ?? 0,
        connectEnabled: ovenData.connectEnabled ?? true,
        calibId: ovenData.calibId ?? 0,
        swCalibEnabled: ovenData.swCalibEnabled ?? true,
        tempLimitEnabled: ovenData.tempLimitEnabled ?? true,
        platTempMin: ovenData.platTempMin ?? 0,
        platTempMax: ovenData.platTempMax ?? 0,
        inTempMax: ovenData.inTempMax ?? 0,
        alertMessage: ovenData.alertMessage ?? null,
        isNewVersion: ovenData.isNewVersion,
      })) as unknown as Oven;

      return result;
    } catch (error) {
      throw error;
    }
  },
  updateOven: async (
    id: number,
    ovenData: {
      ovenNo: string;
      name: string;
      isNewVersion: boolean;
      workshopId: number;
      sortID: number;
    }
  ) => {
    try {
      const result = (await api.put<Oven>(`/ovens/${id}`, {
        id: id,
        dateAdded: new Date().toISOString(),
        ovenNo: ovenData.ovenNo,
        name: ovenData.name,
        workshopId: ovenData.workshopId,
        sortID: ovenData.sortID,
        x: 0,
        y: 0,
        connectEnabled: true,
        calibId: 0,
        swCalibEnabled: true,
        tempLimitEnabled: true,
        platTempMin: 0,
        platTempMax: 0,
        inTempMax: 0,
        alertMessage: null,
        isNewVersion: ovenData.isNewVersion,
      })) as unknown as Oven;

      return result;
    } catch (error) {
      throw error;
    }
  },
  getPipes: async () => {
    try {
      const result = (await api.get<PipesData>(
        "/pipes"
      )) as unknown as PipesData;

      // Đảm bảo result là array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;
    } catch (error) {
      throw error;
    }
  },
};

export const AlertApi = {
  getAlertSettings: async (id: number) => {
    try {
      const result = (await api.get<AlertSettings>(
        `/alertSettings?id=${id}`
      )) as unknown as AlertSettings;

      return result;
    } catch (error) {
      throw error;
    }
  },
  updateAlertSettings: async (
    id: number,
    settings: Omit<AlertSettings, "id">
  ) => {
    try {
      const result = (await api.put<AlertSettings>(`/alertSettings?id=${id}`, {
        id,
        ...settings,
      })) as unknown as AlertSettings;

      return result;
    } catch (error) {
      throw error;
    }
  },
  getAlertConditions: async (typeId: number) => {
    try {
      const result = (await api.get<AlertConditions>(
        `/alertConditions/type/${typeId}`
      )) as unknown as AlertConditions;

      // Đảm bảo result là array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;
    } catch (error) {
      throw error;
    }
  },
  getAlertConditionsByOven: async (ovenId: number) => {
    try {
      const result = (await api.get<AlertConditions>(
        `/alertConditions/oven/${ovenId}`
      )) as unknown as AlertConditions;

      // Đảm bảo result là array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;
    } catch (error) {
      throw error;
    }
  },
  getAlertConditionsByPipe: async (pipeId: number) => {
    try {
      const result = (await api.get<AlertConditions>(
        `/alertConditions/pipe/${pipeId}`
      )) as unknown as AlertConditions;

      // Đảm bảo result là array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;
    } catch (error) {
      throw error;
    }
  },
  createAlertCondition: async (conditionData: {
    typeId: number;
    objectId: number;
    property: string;
    operator: string;
    value: number;
    group: number;
    atLeast: number;
  }) => {
    try {
      const result = (await api.post<AlertCondition>("/alertConditions", {
        id: 0, // Server sẽ tự tạo ID
        typeId: conditionData.typeId,
        objectId: conditionData.objectId,
        property: conditionData.property,
        operator: conditionData.operator,
        value: conditionData.value,
        group: conditionData.group,
        atLeast: conditionData.atLeast,
      })) as unknown as AlertCondition;

      return result;
    } catch (error) {
      throw error;
    }
  },
  updateAlertCondition: async (
    id: number,
    conditionData: {
      typeId: number;
      objectId: number;
      property: string;
      operator: string;
      value: number;
      group: number;
      atLeast: number;
    }
  ) => {
    try {
      const result = (await api.put<AlertCondition>(`/alertConditions/${id}`, {
        id: id,
        typeId: conditionData.typeId,
        objectId: conditionData.objectId,
        property: conditionData.property,
        operator: conditionData.operator,
        value: conditionData.value,
        group: conditionData.group,
        atLeast: conditionData.atLeast,
      })) as unknown as AlertCondition;

      return result;
    } catch (error) {
      throw error;
    }
  },
  deleteAlertCondition: async (id: number) => {
    try {
      await api.delete(`/alertConditions/${id}`);
    } catch (error) {
      throw error;
    }
  },
};

export const SignalTowerApi = {
  getSignalTowers: async () => {
    try {
      const result = (await api.get<SignalTowersData>(
        "/signalTowers"
      )) as unknown as SignalTowersData;

      // Đảm bảo result là array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;
    } catch (error) {
      throw error;
    }
  },
  searchSignalTowers: async (params: {
    uuid?: string;
    providerId?: number;
    typeId?: number;
    isActive?: boolean;
  }) => {
    try {
      const searchParams = new URLSearchParams();

      if (params.uuid) {
        searchParams.append("uuid", params.uuid);
      }
      if (params.providerId !== undefined) {
        searchParams.append("providerId", params.providerId.toString());
      }
      if (params.typeId !== undefined) {
        searchParams.append("typeId", params.typeId.toString());
      }
      if (params.isActive !== undefined) {
        searchParams.append("isActive", params.isActive.toString());
      }

      const result = (await api.get<SignalTowersData>(
        `/signalTowers/search?${searchParams.toString()}`
      )) as unknown as SignalTowersData;

      // Đảm bảo result là array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;
    } catch (error) {
      throw error;
    }
  },
  createSignalTower: async (towerData: {
    typeId: number;
    typeName: string;
    providerId: number;
    providerName: string;
    uuid: string;
    name: string;
    status: boolean;
    description: string;
    exData: SignalTowerExData;
  }) => {
    try {
      const result = (await api.post<SignalTower>("/signalTowers", {
        id: 0, // Server sẽ tự tạo ID
        typeId: towerData.typeId,
        typeName: towerData.typeName,
        providerId: towerData.providerId,
        providerName: towerData.providerName,
        uuid: towerData.uuid,
        name: towerData.name,
        status: towerData.status,
        statusName: towerData.status ? "Sử dụng" : "Không sử dụng",
        description: towerData.description,
        exData: towerData.exData,
      })) as unknown as SignalTower;

      return result;
    } catch (error) {
      throw error;
    }
  },
  updateSignalTower: async (
    id: number,
    towerData: {
      typeId: number;
      typeName: string;
      providerId: number;
      providerName: string;
      uuid: string;
      name: string;
      status: boolean;
      description: string;
      exData: SignalTowerExData;
    }
  ) => {
    try {
      const result = (await api.put<SignalTower>(`/signalTowers/${id}`, {
        id: id,
        typeId: towerData.typeId,
        typeName: towerData.typeName,
        providerId: towerData.providerId,
        providerName: towerData.providerName,
        uuid: towerData.uuid,
        name: towerData.name,
        status: towerData.status,
        statusName: towerData.status ? "Sử dụng" : "Không sử dụng",
        description: towerData.description,
        exData: towerData.exData,
      })) as unknown as SignalTower;

      return result;
    } catch (error) {
      throw error;
    }
  },
  toggleSignalTowerStatus: async (id: number, note: string) => {
    try {
      const result = (await api.patch<SignalTower>(
        `/signalTowers/${id}/toggleStatus`,
        {
          id: id,
          note: note,
        }
      )) as unknown as SignalTower;

      return result;
    } catch (error) {
      throw error;
    }
  },
};

export function persistAuthFromResponse(
  res: AuthResponse,
  options?: { remember?: boolean }
) {
  setAuthTokens({
    token: res.token,
    refreshToken: res.refreshToken,
    tokenExpirationTime: res.tokenExpirationTime,
    remember: options?.remember ?? true,
  });
}
