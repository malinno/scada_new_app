import React, { useState } from "react";
import {
  Box,
  FormControl,
  Select,
  MenuItem,
  Button,
  Typography,
  Paper,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  TextField,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  Switch,
} from "@mui/material";
import { DashboardApi, AlertApi } from "../../api";
import type { Oven, Pipe, AlertConditions, AlertCondition } from "../../api";
import { useAlertMessage } from "../../hooks/useAlertMessage";
import AlertMessage from "../../components/common/AlertMessage";

// Type cho parameter với status
type ParameterWithStatus = {
  id: number;
  name: string;
  type: string;
  status: string;
};
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import RemoveIcon from "@mui/icons-material/Remove";

const AlertConditionScreen: React.FC = () => {
  const { open, message, severity, autoHideDuration, onClose } =
    useAlertMessage();
  const [filterType, setFilterType] = useState("Lò nhiệt");
  const [showFilter, setShowFilter] = useState(false);
  const [showTables, setShowTables] = useState(false);
  const [selectedOven, setSelectedOven] = useState<number | null>(1); // Mặc định chọn lò đầu tiên
  const [selectedParameters, setSelectedParameters] = useState<number[]>([]);
  const [selectedParameterName, setSelectedParameterName] =
    useState<string>("");
  const [selectedShuffleParameter, setSelectedShuffleParameter] =
    useState<boolean>(true);
  const [selectedParameterInModal, setSelectedParameterInModal] =
    useState<string>("");
  const [viewMode, setViewMode] = useState<"list" | "shuffle">("list");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [modalMode, setModalMode] = useState<"edit" | "detail" | "inherit">(
    "edit"
  );
  const [selectedParameterForModal, setSelectedParameterForModal] =
    useState<any>(null);
  const [selectedItemForInherit, setSelectedItemForInherit] =
    useState<any>(null);
  const [selectedAlertConditions, setSelectedAlertConditions] = useState<
    AlertCondition[]
  >([]);
  const [alertConditionDetailLoading, setAlertConditionDetailLoading] =
    useState(false);
  const [alertTab, setAlertTab] = useState(0);
  const [selectedCondition, setSelectedCondition] = useState("");
  const [groups, setGroups] = useState([{ id: 1, name: "Nhóm 1" }]);
  const [groupRows, setGroupRows] = useState<{ [key: number]: number[] }>({
    1: [1], // Mỗi nhóm bắt đầu với 1 row
  });
  const [formValues, setFormValues] = useState({
    log: "",
    invalid: false,
  });
  const [tableValues, setTableValues] = useState<{
    [groupId: number]: {
      [rowId: number]: {
        condition: string;
        value: string;
        duration: string;
      };
    };
  }>({});
  const [messageValues, setMessageValues] = useState({
    group: "",
    content: "",
    repeat: false,
    times: "",
    repeatAfter: "",
    useAlert: false,
  });
  const [emailValues, setEmailValues] = useState({
    group: "",
    subject: "",
    content: "",
    repeat: false,
    times: "",
    repeatAfter: "",
    useAlert: false,
  });
  const [lightValues, setLightValues] = useState({
    light: "",
    floor1: "",
    floor2: "",
    floor3: "",
    floor4: "",
    useAlert: false,
  });
  const [ovens, setOvens] = useState<Oven[]>([]);
  const [pipes, setPipes] = useState<Pipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [pipesLoading, setPipesLoading] = useState(false);
  const [alertConditions, setAlertConditions] = useState<AlertConditions>([]);
  const [alertConditionsLoading, setAlertConditionsLoading] = useState(false);
  const [pipeAlertConditions, setPipeAlertConditions] =
    useState<AlertConditions>([]);
  const [pipeAlertConditionsLoading, setPipeAlertConditionsLoading] =
    useState(false);
  const [ovenInheritSystem, setOvenInheritSystem] = useState<{
    [key: number]: boolean;
  }>({});
  const [pipeInheritSystem, setPipeInheritSystem] = useState<{
    [key: number]: boolean;
  }>({});

  const handleFilterClick = () => {
    setShowFilter(!showFilter);
  };

  const handleFilterApply = async () => {
    setShowFilter(false);
    setShowTables(true);

    // Reset previous data
    setOvens([]);
    setPipes([]);
    setAlertConditions([]);
    setPipeAlertConditions([]);
    setSelectedOven(null);
    setSelectedParameters([]);
    setSelectedParameterName("");
    setSelectedShuffleParameter(false);

    try {
      if (filterType === "Lò nhiệt") {
        // Fetch ovens data
        setLoading(true);
        const ovensData = await DashboardApi.getOvens();
        setOvens(ovensData);
        // Set first oven as selected by default
        if (ovensData.length > 0) {
          setSelectedOven(ovensData[0].id);
        }
      } else if (filterType === "Đường ống") {
        // Fetch pipes data
        setPipesLoading(true);
        const pipesData = await DashboardApi.getPipes();
        setPipes(pipesData);
        // Set first pipe as selected by default
        if (pipesData.length > 0) {
          setSelectedOven(pipesData[0].id);
        }
      }
    } catch (error) {
      // Fallback to empty array if API fails
      if (filterType === "Lò nhiệt") {
        setOvens([]);
      } else {
        setPipes([]);
      }
    } finally {
      setLoading(false);
      setPipesLoading(false);
    }
  };

  // Oven list from API - no longer needed as we use ovens state

  // Fake data cho thông số của lò - fix cứng 8 thông số
  const parameterList: ParameterWithStatus[] = [
    {
      id: 1,
      name: "Nhiệt độ nội áp trái",
      type: "Number",
      status: "Đã kế thừa",
    },
    {
      id: 2,
      name: "Nhiệt độ khuôn trái",
      type: "Number",
      status: "Đã kế thừa",
    },
    { id: 3, name: "Áp suất 1 trái", type: "Number", status: "Đã cài đặt" },
    { id: 4, name: "Áp suất 2 trái", type: "Number", status: "Đã kế thừa" },
    {
      id: 5,
      name: "Nhiệt độ nội áp phải",
      type: "Number",
      status: "Đã kế thừa",
    },
    {
      id: 6,
      name: "Nhiệt độ khuôn phải",
      type: "Number",
      status: "Đã cài đặt",
    },
    { id: 7, name: "Áp suất 1 phải", type: "Number", status: "Đã cài đặt" },
    { id: 8, name: "Áp suất 2 phải", type: "Number", status: "Đã cài đặt" },
  ];

  // Fake data cho thông số của đường ống
  const pipelineParameterList: ParameterWithStatus[] = [
    { id: 1, name: "Nhiệt độ nội áp", type: "Number", status: "Đã cài đặt" },
    { id: 2, name: "Nhiệt độ khuôn", type: "Number", status: "Đã kế thừa" },
    {
      id: 3,
      name: "Nhiệt độ hơi định hình",
      type: "Number",
      status: "Chưa cài đặt",
    },
  ];

  // Data cho shuffle mode - gộp thành 1 điều kiện chung
  const shuffledParameterList = [
    { id: 1, name: "Điều kiện Chung", type: "Number" },
  ];

  const handleOvenSelect = async (ovenId: number) => {
    setSelectedOven(ovenId);
    setSelectedParameters([]); // Reset selected parameters
    setSelectedParameterName(""); // Reset selected parameter name

    // Fetch alert conditions based on filter type
    try {
      if (filterType === "Lò nhiệt") {
        setAlertConditionsLoading(true);
        const conditionsData = await AlertApi.getAlertConditionsByOven(ovenId);
        setAlertConditions(conditionsData);
        // Reset pipe conditions
        setPipeAlertConditions([]);
      } else if (filterType === "Đường ống") {
        setPipeAlertConditionsLoading(true);
        const conditionsData = await AlertApi.getAlertConditionsByPipe(ovenId);
        setPipeAlertConditions(conditionsData);
        // Reset oven conditions
        setAlertConditions([]);
      }
    } catch (error) {
      // Fallback to empty array if API fails
      if (filterType === "Lò nhiệt") {
        setAlertConditions([]);
      } else {
        setPipeAlertConditions([]);
      }
    } finally {
      setAlertConditionsLoading(false);
      setPipeAlertConditionsLoading(false);
    }
  };

  const handleInheritSystemToggle = (id: number, checked: boolean) => {
    // Tìm item được chọn để hiển thị trong dialog
    let selectedItem = null;
    if (filterType === "Lò nhiệt") {
      selectedItem = ovens.find((oven) => oven.id === id);
    } else {
      selectedItem = pipes.find((pipe) => pipe.id === id);
    }

    if (selectedItem) {
      setSelectedItemForInherit(selectedItem);
      setModalMode("inherit");
      setShowEditModal(true);
    }

    // Cập nhật state sau khi xác nhận
    if (filterType === "Lò nhiệt") {
      setOvenInheritSystem((prev) => ({
        ...prev,
        [id]: checked,
      }));
    } else {
      setPipeInheritSystem((prev) => ({
        ...prev,
        [id]: checked,
      }));
    }
  };

  // Convert API data to parameter list format
  const getParameterListFromAPI = () => {
    if (filterType === "Đường ống") {
      // Convert pipe alert conditions to parameter list format
      const uniqueProperties = Array.from(
        new Set(pipeAlertConditions.map((condition) => condition.property))
      );

      return uniqueProperties.map((property, index) => ({
        id: index + 1,
        name: property,
        type: "Number", // Default type, can be enhanced based on actual data
      }));
    }

    // Convert oven alert conditions to parameter list format
    const uniqueProperties = Array.from(
      new Set(alertConditions.map((condition) => condition.property))
    );

    return uniqueProperties.map((property, index) => ({
      id: index + 1,
      name: property,
      type: "Number", // Default type, can be enhanced based on actual data
    }));
  };

  const handleParameterToggle = (parameterId: number) => {
    setSelectedParameters((prev) => {
      // Nếu đã chọn checkbox này, bỏ chọn
      if (prev.includes(parameterId)) {
        setSelectedParameterName("");
        return [];
      } else {
        // Chọn checkbox mới (chỉ cho phép 1 checkbox)
        const currentParameterList =
          filterType === "Đường ống"
            ? pipelineParameterList
            : filterType === "Lò nhiệt"
            ? parameterList
            : getParameterListFromAPI();
        const selectedParameter = currentParameterList.find(
          (p) => p.id === parameterId
        );
        setSelectedParameterName(
          selectedParameter ? selectedParameter.name : ""
        );
        return [parameterId];
      }
    });
  };

  const handleParameterClick = async (parameterId: number) => {
    const currentParameterList =
      filterType === "Đường ống"
        ? pipelineParameterList
        : filterType === "Lò nhiệt"
        ? parameterList
        : getParameterListFromAPI();
    const selectedParameter = currentParameterList.find(
      (p) => p.id === parameterId
    );

    if (selectedParameter) {
      setModalMode("detail");
      setSelectedParameterForModal(selectedParameter);
      setSelectedParameterInModal(selectedParameter.name);

      // Get alert condition details from existing data
      try {
        setAlertConditionDetailLoading(true);
        const currentAlertConditions =
          filterType === "Đường ống" ? pipeAlertConditions : alertConditions;

        // Get property constant for the selected parameter
        const propertyConstant = getPropertyConstant(selectedParameter.name);

        // If no conditions loaded, try to load them first
        if (currentAlertConditions.length === 0) {
          try {
            const typeId = filterType === "Lò nhiệt" ? 1 : 2;
            const allConditions = await AlertApi.getAlertConditions(typeId);

            // Filter by objectId if we have a selected oven
            const filteredConditions = selectedOven
              ? allConditions.filter((c) => c.objectId === selectedOven)
              : allConditions;

            const conditions = filteredConditions.filter((c) =>
              isPropertyMatch(c.property, propertyConstant)
            );

            if (conditions.length > 0) {
              setSelectedAlertConditions(conditions);
            } else {
              setSelectedAlertConditions([]);
            }
          } catch (error) {
            setSelectedAlertConditions([]);
          }
        } else {
          // Find all alert conditions for this property (case insensitive)
          // Support both uppercase and lowercase property names
          const conditions = currentAlertConditions.filter((c) =>
            isPropertyMatch(c.property, propertyConstant)
          );

          if (conditions.length > 0) {
            setSelectedAlertConditions(conditions);
          } else {
            setSelectedAlertConditions([]);
          }
        }
      } catch (error) {
        setSelectedAlertConditions([]);
      } finally {
        setAlertConditionDetailLoading(false);
      }

      setShowDetailModal(true);
    }
  };

  const handleShuffleParameterClick = async () => {
    setSelectedParameterInModal("Điều kiện Chung");

    // Get alert condition details from existing data for shuffle mode
    try {
      setAlertConditionDetailLoading(true);
      const currentAlertConditions =
        filterType === "Đường ống" ? pipeAlertConditions : alertConditions;

      // If no conditions loaded, try to load them first
      if (currentAlertConditions.length === 0) {
        try {
          const typeId = filterType === "Lò nhiệt" ? 1 : 2;
          const allConditions = await AlertApi.getAlertConditions(typeId);

          // Filter by objectId if we have a selected oven
          const filteredConditions = selectedOven
            ? allConditions.filter((c) => c.objectId === selectedOven)
            : allConditions;

          // For shuffle mode, show all conditions or find a specific one
          const conditions = filteredConditions.filter(
            (c) => c.property && c.property.length > 0
          );

          if (conditions.length > 0) {
            setSelectedAlertConditions(conditions);
          } else {
            setSelectedAlertConditions([]);
          }
        } catch (error) {
          setSelectedAlertConditions([]);
        }
      } else {
        // For shuffle mode, we can show all conditions or find a specific one
        // For now, let's find the first available condition
        const condition = currentAlertConditions.find(
          (c) => c.property && c.property.length > 0
        );

        if (condition) {
          setSelectedAlertConditions([condition]);
        } else {
          setSelectedAlertConditions([]);
        }
      }
    } catch (error) {
      setSelectedAlertConditions([]);
    } finally {
      setAlertConditionDetailLoading(false);
    }

    setShowDetailModal(true);
  };

  const handleShuffleParameterToggle = () => {
    setSelectedShuffleParameter((prev) => !prev);
    if (!selectedShuffleParameter) {
      // Khi chọn "Điều kiện chung", cập nhật tên thông số
      setSelectedParameterName("Điều kiện Chung");
    } else {
      // Khi bỏ chọn "Điều kiện chung", reset tên thông số
      setSelectedParameterName("");
    }
  };

  const handleCreateClick = () => {
    if (viewMode === "list" && selectedParameters.length > 0) {
      setModalMode("edit");
      setSelectedParameterForModal({
        id: selectedParameters[0],
        name: selectedParameterName,
        type: "Number",
      });
      setShowEditModal(true);
    } else if (viewMode === "shuffle" && selectedShuffleParameter) {
      setModalMode("edit");
      setSelectedParameterForModal({
        id: 1,
        name: "Điều kiện Chung",
        type: "Number",
      });
      setShowEditModal(true);
    }
  };

  const handleDeleteClick = () => {
    if (
      (viewMode === "list" && selectedParameters.length > 0) ||
      (viewMode === "shuffle" && selectedShuffleParameter)
    ) {
      setShowDeleteModal(true);
    }
  };

  // Function để xóa điều kiện cảnh báo
  const handleDeleteAlertCondition = async () => {
    try {
      if (!selectedOven) {
        throw new Error("Vui lòng chọn lò nhiệt hoặc đường ống");
      }

      // Lấy thông tin parameter được chọn
      const selectedParameter = selectedParameterForModal || {
        id: selectedParameters[0],
        name: selectedParameterName,
        type: "Number",
      };
      const typeId = filterType === "Lò nhiệt" ? 1 : 2;
      const alertConditionsFromAPI = await AlertApi.getAlertConditions(typeId);
      const conditionsToDelete = alertConditionsFromAPI.filter(
        (condition) =>
          condition.objectId === selectedOven &&
          (condition.property === selectedParameter.name ||
            condition.property === getPropertyConstant(selectedParameter.name))
      );

      if (conditionsToDelete.length === 0) {
        throw new Error("Không tìm thấy điều kiện cảnh báo để xóa");
      }

      // Xóa từng điều kiện với id chính xác
      const deletePromises = conditionsToDelete.map((condition) => {
        return AlertApi.deleteAlertCondition(condition.id);
      });

      await Promise.all(deletePromises);

      // Hiển thị alert thành công
      window.dispatchEvent(
        new CustomEvent("alertReceived", {
          detail: {
            message: `Xóa thành công ${conditionsToDelete.length} điều kiện cảnh báo cho ${selectedParameter.name}`,
            severity: "success",
            autoHideDuration: 3000,
          },
        })
      );

      // Đóng dialog và reset form
      setShowDeleteModal(false);
      setSelectedParameters([]);
      setSelectedParameterName("");
      setSelectedShuffleParameter(false);
      setSelectedParameterInModal("");

      // Refresh lại danh sách điều kiện
      if (selectedOven) {
        handleOvenSelect(selectedOven);
      }
    } catch (error) {
      // Hiển thị alert lỗi
      window.dispatchEvent(
        new CustomEvent("alertReceived", {
          detail: {
            message:
              error instanceof Error
                ? error.message
                : "Có lỗi xảy ra khi xóa điều kiện cảnh báo",
            severity: "error",
            autoHideDuration: 5000,
          },
        })
      );
    }
  };

  const handleAddGroup = () => {
    const newGroupId = groups.length + 1;
    setGroups([...groups, { id: newGroupId, name: `Nhóm ${newGroupId}` }]);
    // Thêm rows cho nhóm mới
    setGroupRows({
      ...groupRows,
      [newGroupId]: [1], // Nhóm mới bắt đầu với 1 row
    });
  };

  const handleRemoveGroup = (groupId: number) => {
    if (groups.length > 1) {
      setGroups(groups.filter((group) => group.id !== groupId));
      // Xóa rows của nhóm bị xóa
      const newGroupRows = { ...groupRows };
      delete newGroupRows[groupId];
      setGroupRows(newGroupRows);
    }
  };

  const handleAddRow = (groupId: number) => {
    const currentRows = groupRows[groupId] || [];
    const newRowId = Math.max(...currentRows, 0) + 1;
    setGroupRows({
      ...groupRows,
      [groupId]: [...currentRows, newRowId],
    });
    // Khởi tạo giá trị mặc định cho row mới
    setTableValues((prev) => ({
      ...prev,
      [groupId]: {
        ...prev[groupId],
        [newRowId]: {
          condition: "",
          value: "",
          duration: "",
        },
      },
    }));
  };

  const handleRemoveRow = (groupId: number, rowId: number) => {
    const currentRows = groupRows[groupId] || [];
    if (currentRows.length > 1) {
      setGroupRows({
        ...groupRows,
        [groupId]: currentRows.filter((id) => id !== rowId),
      });
      // Xóa giá trị của row bị xóa
      setTableValues((prev) => {
        const newValues = { ...prev };
        if (newValues[groupId]) {
          delete newValues[groupId][rowId];
        }
        return newValues;
      });
    }
  };

  // Helper function để lấy giá trị của một row
  const getRowValue = (
    groupId: number,
    rowId: number,
    field: "condition" | "value" | "duration"
  ) => {
    return tableValues[groupId]?.[rowId]?.[field] || "";
  };

  // Helper function để cập nhật giá trị của một row
  const updateRowValue = (
    groupId: number,
    rowId: number,
    field: "condition" | "value" | "duration",
    value: string
  ) => {
    setTableValues((prev) => ({
      ...prev,
      [groupId]: {
        ...prev[groupId],
        [rowId]: {
          ...prev[groupId]?.[rowId],
          [field]: value,
        },
      },
    }));
  };

  // Mapping từ tên thông số sang property constant
  const getPropertyConstant = (parameterName: string): string => {
    const propertyMap: { [key: string]: string } = {
      // Lò nhiệt
      "Nhiệt độ nội áp trái": "INTEMPLEFT",
      "Nhiệt độ nội áp phải": "INTEMPRIGHT",
      "Nhiệt độ khuôn trái": "PLATTEMPLEFT",
      "Nhiệt độ khuôn phải": "PLATTEMPRIGHT",
      "Áp suất 1 trái": "PRESLEFT0",
      "Áp suất 2 trái": "PRESLEFT1",
      "Áp suất 1 phải": "PRESRIGHT0",
      "Áp suất 2 phải": "PRESRIGHT1",
      // Đường ống
      "Nhiệt độ nội áp": "PIPE_INTEMP",
      "Nhiệt độ khuôn": "PIPE_PLATTEMP",
      "Nhiệt độ hơi định hình": "PIPE_STEAMTEMP",
    };
    return propertyMap[parameterName] || parameterName;
  };

  // Helper function to check if property matches (case insensitive)
  const isPropertyMatch = (
    conditionProperty: string,
    targetProperty: string
  ): boolean => {
    if (!conditionProperty || !targetProperty) return false;
    const isMatch =
      conditionProperty.toUpperCase() === targetProperty.toUpperCase();

    return isMatch;
  };

  // Mapping từ operator value sang ký hiệu thực tế
  const getOperatorSymbol = (operatorValue: string): string => {
    const operatorMap: { [key: string]: string } = {
      greater: ">=",
      greater_strict: ">",
      less: "<=",
      less_strict: "<",
      equal: "=",
      not_equal: "!=",
    };
    return operatorMap[operatorValue] || operatorValue;
  };

  // Function để tạo điều kiện cảnh báo
  const handleCreateAlertCondition = async () => {
    try {
      if (!selectedOven) {
        throw new Error("Vui lòng chọn lò nhiệt hoặc đường ống");
      }

      // Lấy thông tin parameter được chọn
      const selectedParameter = selectedParameterForModal || {
        id: selectedParameters[0],
        name: selectedParameterName,
        type: "Number",
      };

      // Tạo điều kiện cho từng group và row
      const createPromises: Promise<any>[] = [];

      Object.entries(tableValues).forEach(([groupId, groupData]) => {
        Object.entries(groupData).forEach(([_, rowData]) => {
          if (rowData.condition && rowData.value && rowData.duration) {
            const conditionData = {
              id: 0,
              typeId: filterType === "Lò nhiệt" ? 1 : 2, // 1: Oven, 2: Pipe
              objectId: selectedOven,
              property: getPropertyConstant(selectedParameter.name),
              operator: getOperatorSymbol(rowData.condition),
              value: parseFloat(rowData.value),
              group: parseInt(groupId),
              atLeast: parseInt(rowData.duration),
            };

            createPromises.push(AlertApi.createAlertCondition(conditionData));
          }
        });
      });

      if (createPromises.length === 0) {
        throw new Error("Vui lòng điền đầy đủ thông tin điều kiện");
      }

      // Gọi API tạo tất cả điều kiện
      await Promise.all(createPromises);

      // Hiển thị alert thành công
      window.dispatchEvent(
        new CustomEvent("alertReceived", {
          detail: {
            message: `Tạo thành công ${createPromises.length} điều kiện cảnh báo cho ${selectedParameter.name}`,
            severity: "success",
            autoHideDuration: 3000,
          },
        })
      );

      // Đóng dialog và reset form
      setShowEditModal(false);
      handleReset();
    } catch (error) {
      // Hiển thị alert lỗi
      window.dispatchEvent(
        new CustomEvent("alertReceived", {
          detail: {
            message:
              error instanceof Error
                ? error.message
                : "Có lỗi xảy ra khi tạo điều kiện cảnh báo",
            severity: "error",
            autoHideDuration: 5000,
          },
        })
      );
    }
  };

  // Hàm reset tất cả các trường về trạng thái ban đầu
  const handleReset = () => {
    setFormValues({
      log: "",
      invalid: false,
    });
    setTableValues({});
    setMessageValues({
      group: "",
      content: "",
      repeat: false,
      times: "",
      repeatAfter: "",
      useAlert: false,
    });
    setEmailValues({
      group: "",
      subject: "",
      content: "",
      repeat: false,
      times: "",
      repeatAfter: "",
      useAlert: false,
    });
    setLightValues({
      light: "",
      floor1: "",
      floor2: "",
      floor3: "",
      floor4: "",
      useAlert: false,
    });
    setSelectedCondition("");
    setSelectedParameterName("");
    setSelectedShuffleParameter(false);
    setSelectedParameterInModal("");
    setSelectedParameterForModal(null);
    setSelectedItemForInherit(null);
    setSelectedAlertConditions([]);
    setModalMode("edit");
    setAlertTab(0);
    setGroups([{ id: 1, name: "Nhóm 1" }]);
    setGroupRows({
      1: [1],
    });
  };

  // Kiểm tra xem form có đầy đủ thông tin không
  const isFormComplete = () => {
    // Kiểm tra log có được điền không
    const hasLog = formValues.log.trim().length > 0;

    // Kiểm tra điều kiện có được chọn không
    const hasCondition = selectedCondition !== "";

    // Kiểm tra các trường trong bảng có được điền không
    const hasTableData = Object.values(tableValues).some((groupData) =>
      Object.values(groupData).some(
        (rowData) =>
          rowData.condition !== "" ||
          rowData.value.trim().length > 0 ||
          rowData.duration.trim().length > 0
      )
    );

    // Kiểm tra các trường trong tab tin nhắn có được điền không
    const hasMessageGroup = messageValues.group.trim().length > 0;
    const hasMessageContent = messageValues.content.trim().length > 0;

    // Kiểm tra các trường trong tab email có được điền không
    const hasEmailGroup = emailValues.group.trim().length > 0;
    const hasEmailSubject = emailValues.subject.trim().length > 0;
    const hasEmailContent = emailValues.content.trim().length > 0;

    // Kiểm tra các trường trong tab đèn có được điền không
    const hasLight = lightValues.light.trim().length > 0;
    const hasLightFloor =
      lightValues.floor1.trim().length > 0 ||
      lightValues.floor2.trim().length > 0 ||
      lightValues.floor3.trim().length > 0 ||
      lightValues.floor4.trim().length > 0;

    // Chỉ cần có log HOẶC có ít nhất một trường trong bảng được điền HOẶC có thông tin tin nhắn HOẶC có thông tin email HOẶC có thông tin đèn
    return (
      hasLog ||
      hasCondition ||
      hasTableData ||
      hasMessageGroup ||
      hasMessageContent ||
      hasEmailGroup ||
      hasEmailSubject ||
      hasEmailContent ||
      hasLight ||
      hasLightFloor
    );
  };

  return (
    <Box
      sx={{
        padding: 2,
        position: "relative",
      }}
    >
      {/* 3 nút điều khiển ở góc trên bên trái: Lọc, Tạo mới, Xóa */}
      <Box
        sx={{
          position: "absolute",
          top: 16,
          left: 16,
          display: "flex",
          gap: 1,
        }}
      >
        <IconButton
          onClick={handleFilterClick}
          sx={{
            backgroundColor: "#1976d2",
            color: "white",
            width: 48,
            height: 48,
            borderRadius: 2,
            boxShadow: "0 4px 12px rgba(25, 118, 210, 0.3)",
            transition: "all 0.3s ease",
            "&:hover": {
              backgroundColor: "#1565c0",
              transform: "translateY(-2px)",
              boxShadow: "0 6px 16px rgba(25, 118, 210, 0.4)",
            },
            "&:active": {
              transform: "translateY(0px)",
              boxShadow: "0 2px 8px rgba(25, 118, 210, 0.3)",
            },
          }}
        >
          <FilterAltIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <IconButton
          disabled={
            viewMode === "list"
              ? selectedParameters.length === 0
              : !selectedShuffleParameter
          }
          onClick={handleCreateClick}
          sx={{
            backgroundColor: (
              viewMode === "list"
                ? selectedParameters.length > 0
                : selectedShuffleParameter
            )
              ? "#ff9800"
              : "#cccccc",
            color: "white",
            width: 48,
            height: 48,
            borderRadius: 2,
            boxShadow: (
              viewMode === "list"
                ? selectedParameters.length > 0
                : selectedShuffleParameter
            )
              ? "0 4px 12px rgba(255, 152, 0, 0.3)"
              : "0 2px 4px rgba(0, 0, 0, 0.1)",
            transition: "all 0.3s ease",
            "&:hover": {
              backgroundColor: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "#f57c00"
                : "#cccccc",
              transform: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "translateY(-2px)"
                : "none",
              boxShadow: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "0 6px 16px rgba(255, 152, 0, 0.4)"
                : "0 2px 4px rgba(0, 0, 0, 0.1)",
            },
            "&:active": {
              transform: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "translateY(0px)"
                : "none",
              boxShadow: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "0 2px 8px rgba(255, 152, 0, 0.3)"
                : "0 2px 4px rgba(0, 0, 0, 0.1)",
            },
            "&.Mui-disabled": {
              backgroundColor: "#cccccc",
              color: "#999999",
            },
          }}
        >
          <AddIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <IconButton
          disabled={
            viewMode === "list"
              ? selectedParameters.length === 0
              : !selectedShuffleParameter
          }
          onClick={handleDeleteClick}
          sx={{
            backgroundColor: (
              viewMode === "list"
                ? selectedParameters.length > 0
                : selectedShuffleParameter
            )
              ? "#f44336"
              : "#cccccc",
            color: "white",
            width: 48,
            height: 48,
            borderRadius: 2,
            boxShadow: (
              viewMode === "list"
                ? selectedParameters.length > 0
                : selectedShuffleParameter
            )
              ? "0 4px 12px rgba(244, 67, 54, 0.3)"
              : "0 2px 4px rgba(0, 0, 0, 0.1)",
            transition: "all 0.3s ease",
            "&:hover": {
              backgroundColor: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "#d32f2f"
                : "#cccccc",
              transform: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "translateY(-2px)"
                : "none",
              boxShadow: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "0 6px 16px rgba(244, 67, 54, 0.4)"
                : "0 2px 4px rgba(0, 0, 0, 0.1)",
            },
            "&:active": {
              transform: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "translateY(0px)"
                : "none",
              boxShadow: (
                viewMode === "list"
                  ? selectedParameters.length > 0
                  : selectedShuffleParameter
              )
                ? "0 2px 8px rgba(244, 67, 54, 0.3)"
                : "0 2px 4px rgba(0, 0, 0, 0.1)",
            },
            "&.Mui-disabled": {
              backgroundColor: "#cccccc",
              color: "#999999",
            },
          }}
        >
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>

      {/* 2 nút điều khiển ở góc trên bên phải - chỉ hiện khi có table */}
      {showTables && (
        <Box
          sx={{
            position: "absolute",
            top: 16,
            right: 16,
            display: "flex",
            gap: 1,
          }}
        >
          {/* Toggle button cho view mode */}
          <Box
            sx={{
              display: "flex",
              backgroundColor: "#f5f5f5",
              borderRadius: 2,
              padding: "4px",
              border: "1px solid #e0e0e0",
            }}
          >
            <IconButton
              onClick={() => {
                setViewMode("list");
                // Reset shuffle parameter khi chuyển về list mode
                setSelectedShuffleParameter(false);
                setSelectedParameterName("");
                setSelectedParameters([]);
              }}
              sx={{
                backgroundColor:
                  viewMode === "list" ? "#1976d2" : "transparent",
                color: viewMode === "list" ? "white" : "#666",
                width: 40,
                height: 40,
                borderRadius: 1.5,
                transition: "all 0.3s ease",
                "&:hover": {
                  backgroundColor: viewMode === "list" ? "#1565c0" : "#f0f0f0",
                },
              }}
            >
              <FormatListBulletedIcon sx={{ fontSize: 18 }} />
            </IconButton>
            <IconButton
              onClick={() => {
                setViewMode("shuffle");
                // Tự động check "Điều kiện chung" khi chuyển sang shuffle mode
                setSelectedShuffleParameter(true);
                setSelectedParameterName("Điều kiện Chung");
                // Reset các thông số khác
                setSelectedParameters([]);
              }}
              sx={{
                backgroundColor:
                  viewMode === "shuffle" ? "#1976d2" : "transparent",
                color: viewMode === "shuffle" ? "white" : "#666",
                width: 40,
                height: 40,
                borderRadius: 1.5,
                transition: "all 0.3s ease",
                "&:hover": {
                  backgroundColor:
                    viewMode === "shuffle" ? "#1565c0" : "#f0f0f0",
                },
              }}
            >
              <ShuffleIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </Box>
      )}

      {/* Dialog box "Bộ lọc" chỉ hiện khi click nút lọc */}
      {showFilter && (
        <Paper
          sx={{
            position: "absolute",
            top: 80,
            left: 16,
            padding: 1,
            minWidth: 320,
            borderRadius: 3,
            border: "1px solid #e0e0e0",
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            zIndex: 1000,
            backdropFilter: "blur(10px)",
            backgroundColor: "rgba(255, 255, 255, 0.95)",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              textAlign: "center",
              fontSize: "15px",
              fontWeight: 500,
              color: "#000000",
              letterSpacing: "0.5px",
              marginBottom: 2,
            }}
          >
            Bộ lọc
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography
              sx={{
                fontSize: "0.875rem",
                fontWeight: 500,
                color: "#000000",
                marginBottom: 1,
              }}
            >
              <span style={{ color: "#FF0000" }}>*</span> Loại
            </Typography>
          </Box>
          <FormControl fullWidth sx={{ mb: 4 }}>
            <Select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              displayEmpty
              sx={{
                borderRadius: 2,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#e0e0e0",
                  borderWidth: "2px",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#1976d2",
                  borderWidth: "2px",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#1976d2",
                  borderWidth: "2px",
                },
                "& .MuiSelect-icon": {
                  color: "#1976d2",
                },
              }}
            >
              <MenuItem value="Lò nhiệt" sx={{ color: "black" }}>
                Lò nhiệt
              </MenuItem>
              <MenuItem value="Đường ống" sx={{ color: "black" }}>
                Đường ống
              </MenuItem>
            </Select>
          </FormControl>

          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              variant="contained"
              onClick={handleFilterApply}
              sx={{
                backgroundColor: "#1677FF",
                color: "white",
                height: "40px",
                width: "111px",
                borderRadius: 2,
                textTransform: "none",
                fontSize: "0.875rem",
                fontWeight: 500,
                boxShadow: "0 2px 8px rgba(22, 119, 255, 0.3)",
                transition: "all 0.3s ease",
                "&:hover": {
                  backgroundColor: "#0958d9",
                  boxShadow: "0 4px 12px rgba(22, 119, 255, 0.4)",
                },
              }}
            >
              Lọc
            </Button>
          </Box>
        </Paper>
      )}

      {/* Giao diện 2 bảng */}
      {showTables && (
        <Box sx={{ marginTop: 8, display: "flex", gap: 2 }}>
          {/* Bảng bên trái - Danh sách lò nhiệt */}
          <Paper sx={{ flex: 1, maxHeight: 1000, overflow: "hidden" }}>
            <TableContainer sx={{ maxHeight: 950 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        backgroundColor: "#f5f5f5",
                        padding: "6px 12px",
                        fontSize: "0.8rem",
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      STT
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        backgroundColor: "#f5f5f5",
                        padding: "6px 12px",
                        fontSize: "0.8rem",
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      {filterType === "Đường ống"
                        ? "Tên đường ống"
                        : "Tên lò nhiệt"}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        backgroundColor: "#f5f5f5",
                        padding: "6px 12px",
                        fontSize: "0.8rem",
                        textAlign: "center",
                      }}
                    >
                      Kế thừa điều kiện hệ thống
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filterType === "Đường ống" ? (
                    // Hiển thị pipes data
                    pipesLoading ? (
                      <TableRow>
                        <TableCell
                          colSpan={3}
                          sx={{ textAlign: "center", padding: "20px" }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Đang tải dữ liệu đường ống...
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : pipes.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={3}
                          sx={{ textAlign: "center", padding: "20px" }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Không có dữ liệu đường ống
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      pipes.slice(0, 20).map((pipe, index) => (
                        <TableRow
                          key={pipe.id}
                          onClick={() => handleOvenSelect(pipe.id)}
                          sx={{
                            cursor: "pointer",
                            backgroundColor:
                              selectedOven === pipe.id ? "#e3f2fd" : "inherit",
                            "&:hover": {
                              backgroundColor:
                                selectedOven === pipe.id
                                  ? "#e3f2fd"
                                  : "#f5f5f5",
                            },
                            height: "32px",
                          }}
                        >
                          <TableCell
                            sx={{
                              padding: "2px 12px",
                              fontSize: "0.8rem",
                              borderRight: "1px solid #e0e0e0",
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              {selectedOven === pipe.id && (
                                <PlayArrowIcon
                                  sx={{ color: "#1976d2", fontSize: 12 }}
                                />
                              )}
                              {index + 1}
                            </Box>
                          </TableCell>
                          <TableCell
                            sx={{
                              padding: "2px 12px",
                              fontSize: "0.8rem",
                              borderRight: "1px solid #e0e0e0",
                            }}
                          >
                            {pipe.description}
                          </TableCell>
                          <TableCell
                            sx={{
                              padding: "2px 12px",
                              fontSize: "0.8rem",
                              textAlign: "center",
                            }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Switch
                              checked={pipeInheritSystem[pipe.id] || false}
                              onChange={(e) =>
                                handleInheritSystemToggle(
                                  pipe.id,
                                  e.target.checked
                                )
                              }
                              size="small"
                              sx={{
                                "& .MuiSwitch-switchBase.Mui-checked": {
                                  color: "#1976d2",
                                },
                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                                  {
                                    backgroundColor: "#1976d2",
                                  },
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    )
                  ) : // Hiển thị ovens data
                  loading ? (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        sx={{ textAlign: "center", padding: "20px" }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          Đang tải dữ liệu lò nhiệt...
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : ovens.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        sx={{ textAlign: "center", padding: "20px" }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          Không có dữ liệu lò nhiệt
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    ovens.slice(0, 20).map((oven, index) => (
                      <TableRow
                        key={oven.id}
                        onClick={() => handleOvenSelect(oven.id)}
                        sx={{
                          cursor: "pointer",
                          backgroundColor:
                            selectedOven === oven.id ? "#e3f2fd" : "inherit",
                          "&:hover": {
                            backgroundColor:
                              selectedOven === oven.id ? "#e3f2fd" : "#f5f5f5",
                          },
                          height: "32px",
                        }}
                      >
                        <TableCell
                          sx={{
                            padding: "2px 12px",
                            fontSize: "0.8rem",
                            borderRight: "1px solid #e0e0e0",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            {selectedOven === oven.id && (
                              <PlayArrowIcon
                                sx={{ color: "#1976d2", fontSize: 12 }}
                              />
                            )}
                            {index + 1}
                          </Box>
                        </TableCell>
                        <TableCell
                          sx={{
                            padding: "2px 12px",
                            fontSize: "0.8rem",
                            borderRight: "1px solid #e0e0e0",
                          }}
                        >
                          {oven.name}
                        </TableCell>
                        <TableCell
                          sx={{
                            padding: "2px 12px",
                            fontSize: "0.8rem",
                            textAlign: "center",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Switch
                            checked={ovenInheritSystem[oven.id] || false}
                            onChange={(e) =>
                              handleInheritSystemToggle(
                                oven.id,
                                e.target.checked
                              )
                            }
                            size="small"
                            sx={{
                              "& .MuiSwitch-switchBase.Mui-checked": {
                                color: "#1976d2",
                              },
                              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                                {
                                  backgroundColor: "#1976d2",
                                },
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box
              sx={{
                padding: 2,
                borderTop: "1px solid #e0e0e0",
                backgroundColor: "#f5f5f5",
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                Tổng: {filterType === "Đường ống" ? pipes.length : ovens.length}
              </Typography>
            </Box>
          </Paper>

          {/* Bảng bên phải - Thông số */}
          <Paper
            sx={{
              flex: 1,
              maxHeight: 1000,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <TableContainer sx={{ flex: 1 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    {viewMode === "shuffle" ? (
                      <>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: "#f5f5f5",
                            width: 60,
                            padding: "6px 12px",
                            fontSize: "0.8rem",
                            borderRight: "1px solid #e0e0e0",
                          }}
                        ></TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: "#f5f5f5",
                            width: 60,
                            padding: "6px 12px",
                            fontSize: "0.8rem",
                            borderRight: "1px solid #e0e0e0",
                          }}
                        >
                          STT
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: "#f5f5f5",
                            padding: "6px 12px",
                            fontSize: "0.8rem",
                          }}
                        >
                          Nội dung
                        </TableCell>
                      </>
                    ) : (
                      <>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: "#f5f5f5",
                            width: 60,
                            padding: "6px 12px",
                            fontSize: "0.8rem",
                            borderRight: "1px solid #e0e0e0",
                          }}
                        ></TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: "#f5f5f5",
                            width: 60,
                            padding: "6px 12px",
                            fontSize: "0.8rem",
                            borderRight: "1px solid #e0e0e0",
                          }}
                        >
                          STT
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: "#f5f5f5",
                            padding: "6px 12px",
                            fontSize: "0.8rem",
                            borderRight: "1px solid #e0e0e0",
                          }}
                        >
                          Thông số
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: "#f5f5f5",
                            width: 100,
                            padding: "6px 12px",
                            fontSize: "0.8rem",
                            borderRight: "1px solid #e0e0e0",
                          }}
                        >
                          Kiểu
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            backgroundColor: "#f5f5f5",
                            padding: "6px 12px",
                            fontSize: "0.8rem",
                          }}
                        >
                          Trạng thái
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {alertConditionsLoading || pipeAlertConditionsLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={viewMode === "shuffle" ? 3 : 5}
                        sx={{ textAlign: "center", padding: "20px" }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          Đang tải dữ liệu điều kiện cảnh báo...
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (filterType === "Lò nhiệt"
                      ? parameterList
                      : filterType === "Đường ống"
                      ? pipelineParameterList
                      : getParameterListFromAPI()
                    ).length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={viewMode === "shuffle" ? 3 : 5}
                        sx={{ textAlign: "center", padding: "20px" }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          {selectedOven
                            ? `Không có điều kiện cảnh báo cho ${
                                filterType === "Đường ống"
                                  ? "đường ống"
                                  : "lò nhiệt"
                              } này`
                            : "Vui lòng chọn một item từ bảng bên trái"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    (viewMode === "shuffle"
                      ? shuffledParameterList
                      : filterType === "Lò nhiệt"
                      ? parameterList
                      : filterType === "Đường ống"
                      ? pipelineParameterList
                      : getParameterListFromAPI()
                    ).map((parameter, index) => (
                      <TableRow key={parameter.id} sx={{ height: "32px" }}>
                        {viewMode === "shuffle" ? (
                          <>
                            <TableCell
                              sx={{
                                padding: "2px 12px",
                                borderRight: "1px solid #e0e0e0",
                              }}
                            >
                              <Checkbox
                                checked={selectedShuffleParameter}
                                onChange={handleShuffleParameterToggle}
                              />
                            </TableCell>
                            <TableCell
                              sx={{
                                padding: "2px 12px",
                                fontSize: "0.8rem",
                                borderRight: "1px solid #e0e0e0",
                              }}
                            >
                              {index + 1}
                            </TableCell>
                            <TableCell
                              sx={{
                                padding: "2px 12px",
                                fontSize: "0.8rem",
                                cursor: "pointer",
                                "&:hover": {
                                  backgroundColor: "#f0f8ff",
                                  textDecoration: "underline",
                                },
                              }}
                              onClick={handleShuffleParameterClick}
                            >
                              {parameter.name}
                            </TableCell>
                          </>
                        ) : (
                          <>
                            <TableCell
                              sx={{
                                padding: "2px 12px",
                                borderRight: "1px solid #e0e0e0",
                              }}
                            >
                              <Checkbox
                                checked={selectedParameters.includes(
                                  parameter.id
                                )}
                                onChange={() =>
                                  handleParameterToggle(parameter.id)
                                }
                              />
                            </TableCell>
                            <TableCell
                              sx={{
                                padding: "2px 12px",
                                fontSize: "0.8rem",
                                borderRight: "1px solid #e0e0e0",
                              }}
                            >
                              {index + 1}
                            </TableCell>
                            <TableCell
                              sx={{
                                padding: "2px 12px",
                                fontSize: "0.8rem",
                                borderRight: "1px solid #e0e0e0",
                                cursor: "pointer",
                                "&:hover": {
                                  backgroundColor: "#f0f8ff",
                                  textDecoration: "underline",
                                },
                              }}
                              onClick={() => handleParameterClick(parameter.id)}
                            >
                              {parameter.name}
                            </TableCell>
                            <TableCell
                              sx={{
                                padding: "2px 12px",
                                fontSize: "0.8rem",
                                borderRight: "1px solid #e0e0e0",
                              }}
                            >
                              {parameter.type}
                            </TableCell>
                            <TableCell
                              sx={{
                                padding: "2px 12px",
                                fontSize: "0.8rem",
                                textAlign: "center",
                              }}
                            >
                              <Typography
                                variant="body2"
                                sx={{
                                  color:
                                    (parameter as any).status === "Đã kế thừa"
                                      ? "#1976d2"
                                      : (parameter as any).status ===
                                        "Đã cài đặt"
                                      ? "#4caf50"
                                      : "#f44336",
                                  cursor: "pointer",
                                  "&:hover": {
                                    textDecoration: "underline",
                                  },
                                }}
                                onClick={() => {}}
                              >
                                {(parameter as any).status || "Chưa cài đặt"}
                              </Typography>
                            </TableCell>
                          </>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box
              sx={{
                padding: "8px 16px",
                borderTop: "1px solid #e0e0e0",
                backgroundColor: "#f5f5f5",
                height: "55px",
                display: "flex",
                alignItems: "center",
                marginTop: "auto",
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 500, fontSize: "0.875rem" }}
              >
                Tổng:{" "}
                {viewMode === "shuffle"
                  ? shuffledParameterList.length
                  : filterType === "Lò nhiệt"
                  ? parameterList.length
                  : filterType === "Đường ống"
                  ? pipelineParameterList.length
                  : getParameterListFromAPI().length}
              </Typography>
            </Box>
          </Paper>
        </Box>
      )}

      {/* Modal Điều kiện cảnh báo */}
      <Dialog
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        maxWidth={false}
        fullWidth={false}
        PaperProps={{
          sx: {
            position: "fixed",
            top: 0,
            right: 0,
            bottom: 0,
            margin: 0,
            width: "900px",
            maxHeight: "100vh",
            borderRadius: 0,
            backgroundColor: "white",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 24px",
            borderBottom: "1px solid #e0e0e0",
            backgroundColor: "#BCD7FF",
            height: "59px",
            fontWeight: 600,
            fontSize: "1.25rem",
            color: "#36347D",
          }}
        >
          {modalMode === "edit"
            ? "Đặt điều kiện cảnh báo"
            : modalMode === "inherit"
            ? "Xác nhận kế thừa điều kiện hệ thống"
            : "Điều kiện cảnh báo"}
          <IconButton
            onClick={() => setShowEditModal(false)}
            sx={{ color: "#666" }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            padding: "24px",
            // height: "calc(100vh - 59px)",
            overflow: "auto",
          }}
        >
          {modalMode === "inherit" ? (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <Typography
                variant="h6"
                sx={{
                  mb: 3,
                  fontSize: "1.1rem",
                  fontWeight: 500,
                  color: "#000000",
                }}
              >
                Bạn có chắc chắn muốn kế thừa điều kiện cảnh báo của hệ thống
                cho {filterType === "Đường ống" ? "đường ống" : "lò nhiệt"}{" "}
                <span style={{ color: "#1677FF", fontWeight: 600 }}>
                  {selectedItemForInherit?.name ||
                    selectedItemForInherit?.description ||
                    "N/A"}
                </span>{" "}
                không?
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "#f44336",
                  fontSize: "0.9rem",
                  fontStyle: "italic",
                  mb: 4,
                }}
              >
                * Lưu ý: Chỉ kế thừa điều kiện cho những thông số chưa đặt điều
                kiện cảnh báo
              </Typography>
            </Box>
          ) : (
            <>
              {/* Phần Điều kiện */}
              <Box sx={{ mb: 3, pb: 3, borderBottom: "1px solid #e0e0e0" }}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 500,
                      fontSize: "15px",
                      fontFamily: "Roboto",
                      color: "#000000",
                      mr: 2,
                    }}
                  >
                    Điều kiện
                  </Typography>
                  <Box
                    sx={{ flex: 1, height: "1px", backgroundColor: "#e0e0e0" }}
                  />
                </Box>

                {/* Các nhóm và điều kiện */}
                {groups.map((group) => (
                  <Box key={group.id} sx={{ mb: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        mb: 1,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 500,
                            fontSize: "15px",
                            fontFamily: "Roboto",
                            color: "#000000",
                          }}
                        >
                          {group.name}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={
                            group.id === 1
                              ? handleAddGroup
                              : () => handleRemoveGroup(group.id)
                          }
                          sx={{
                            backgroundColor: "#D9D9D9",
                            color: "#FFFFFF",
                            width: 24,
                            height: 24,
                            borderRadius: 2,
                            "&:hover": {
                              backgroundColor: "#bbdefb",
                            },
                          }}
                        >
                          {group.id === 1 ? (
                            <AddIcon sx={{ fontSize: 16 }} />
                          ) : (
                            <RemoveIcon sx={{ fontSize: 16 }} />
                          )}
                        </IconButton>
                      </Box>

                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            fontSize: "15px",
                            fontFamily: "Roboto",
                            color: "#000000",
                          }}
                        >
                          Điều kiện:{" "}
                          <span style={{ color: "#1677FF" }}>
                            {groupRows[group.id]?.length || 1}
                          </span>
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleAddRow(group.id)}
                          sx={{
                            backgroundColor: "#D9D9D9",
                            color: "#FFFFFF",
                            width: 24,
                            height: 24,
                            borderRadius: 2,
                            "&:hover": {
                              backgroundColor: "#bbdefb",
                            },
                          }}
                        >
                          <AddIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Box>
                    </Box>

                    {/* Bảng điều kiện */}
                    <Box sx={{ position: "relative" }}>
                      <Paper
                        sx={{
                          border: "1px solid #e0e0e0",
                          borderRadius: 1,
                          overflow: "hidden",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                          marginRight: "40px", // Thêm margin bên phải để tránh icon đè lên
                        }}
                      >
                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr 1fr 1fr",
                          }}
                        >
                          {/* Header row */}
                          <Box
                            sx={{
                              backgroundColor: "#F0F0F0",
                              padding: "12px 16px",
                              borderBottom: "1px solid #e0e0e0",
                              borderRight: "1px solid #e0e0e0",
                              display: "flex",
                              alignItems: "center",
                              minHeight: "48px",
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 500,
                                fontSize: "15px",
                                fontFamily: "Roboto",
                                color: "#000000",
                              }}
                            >
                              Thông số
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              backgroundColor: "#F0F0F0",
                              padding: "12px 16px",
                              borderBottom: "1px solid #e0e0e0",
                              borderRight: "1px solid #e0e0e0",
                              display: "flex",
                              alignItems: "center",
                              minHeight: "48px",
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 500,
                                fontSize: "15px",
                                fontFamily: "Roboto",
                                color: "#000000",
                              }}
                            >
                              Điều kiện
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              backgroundColor: "#F0F0F0",
                              padding: "12px 16px",
                              borderBottom: "1px solid #e0e0e0",
                              borderRight: "1px solid #e0e0e0",
                              display: "flex",
                              alignItems: "center",
                              minHeight: "48px",
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 500,
                                fontSize: "15px",
                                fontFamily: "Roboto",
                                color: "#000000",
                              }}
                            >
                              Giá trị
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              backgroundColor: "#F0F0F0",
                              padding: "12px 16px",
                              borderBottom: "1px solid #e0e0e0",
                              display: "flex",
                              alignItems: "center",
                              minHeight: "48px",
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 500,
                                fontSize: "15px",
                                fontFamily: "Roboto",
                                color: "#000000",
                              }}
                            >
                              Ít nhất (s)
                            </Typography>
                          </Box>

                          {/* Data rows */}
                          {(groupRows[group.id] || [1]).map((rowId, index) => (
                            <React.Fragment key={rowId}>
                              <Box
                                sx={{
                                  padding: "12px 16px",
                                  borderRight: "1px solid #e0e0e0",
                                  backgroundColor: "white",
                                  display: "flex",
                                  alignItems: "center",
                                  minHeight: "56px",
                                  borderBottom:
                                    index <
                                    (groupRows[group.id]?.length || 1) - 1
                                      ? "1px solid #e0e0e0"
                                      : "none",
                                }}
                              >
                                {selectedParameterName === "Điều kiện Chung" ? (
                                  <FormControl size="small" fullWidth>
                                    <Select
                                      value={selectedParameterInModal}
                                      onChange={(e) =>
                                        setSelectedParameterInModal(
                                          e.target.value
                                        )
                                      }
                                      displayEmpty
                                      sx={{
                                        "& .MuiOutlinedInput-notchedOutline": {
                                          borderColor: "#d0d0d0",
                                          borderWidth: "1px",
                                        },
                                        "&:hover .MuiOutlinedInput-notchedOutline":
                                          {
                                            borderColor: "#1976d2",
                                          },
                                        "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                          {
                                            borderColor: "#1976d2",
                                            borderWidth: "2px",
                                          },
                                      }}
                                    >
                                      {parameterList.map((param) => (
                                        <MenuItem
                                          key={param.id}
                                          value={param.name}
                                        >
                                          {param.name}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  </FormControl>
                                ) : (
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      fontSize: "15px",
                                      fontFamily: "Roboto",
                                      color: "#000000",
                                      fontWeight: 400,
                                    }}
                                  >
                                    {selectedParameterForModal?.name ||
                                      selectedParameterName ||
                                      "Nhiệt độ nội áp trái"}
                                  </Typography>
                                )}
                              </Box>
                              <Box
                                sx={{
                                  padding: "8px 16px",
                                  borderRight: "1px solid #e0e0e0",
                                  backgroundColor: "white",
                                  display: "flex",
                                  alignItems: "center",
                                  minHeight: "56px",
                                  borderBottom:
                                    index <
                                    (groupRows[group.id]?.length || 1) - 1
                                      ? "1px solid #e0e0e0"
                                      : "none",
                                }}
                              >
                                <FormControl size="small" fullWidth>
                                  <Select
                                    value={getRowValue(
                                      group.id,
                                      rowId,
                                      "condition"
                                    )}
                                    onChange={(e) =>
                                      updateRowValue(
                                        group.id,
                                        rowId,
                                        "condition",
                                        e.target.value
                                      )
                                    }
                                    displayEmpty
                                    sx={{
                                      "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#d0d0d0",
                                        borderWidth: "1px",
                                      },
                                      "&:hover .MuiOutlinedInput-notchedOutline":
                                        {
                                          borderColor: "#1976d2",
                                        },
                                      "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                        {
                                          borderColor: "#1976d2",
                                          borderWidth: "2px",
                                        },
                                    }}
                                  >
                                    <MenuItem value="">Chọn</MenuItem>
                                    <MenuItem value="greater">≥</MenuItem>
                                    <MenuItem value="greater_strict">
                                      {">"}
                                    </MenuItem>
                                    <MenuItem value="less">≤</MenuItem>
                                    <MenuItem value="less_strict">
                                      {"<"}
                                    </MenuItem>
                                    <MenuItem value="equal">=</MenuItem>
                                    <MenuItem value="not_equal">≠</MenuItem>
                                  </Select>
                                </FormControl>
                              </Box>
                              <Box
                                sx={{
                                  padding: "8px 16px",
                                  borderRight: "1px solid #e0e0e0",
                                  backgroundColor: "white",
                                  display: "flex",
                                  alignItems: "center",
                                  minHeight: "56px",
                                  borderBottom:
                                    index <
                                    (groupRows[group.id]?.length || 1) - 1
                                      ? "1px solid #e0e0e0"
                                      : "none",
                                }}
                              >
                                <TextField
                                  size="small"
                                  placeholder="Nhập"
                                  value={getRowValue(group.id, rowId, "value")}
                                  onChange={(e) =>
                                    updateRowValue(
                                      group.id,
                                      rowId,
                                      "value",
                                      e.target.value
                                    )
                                  }
                                  fullWidth
                                  sx={{
                                    "& .MuiOutlinedInput-notchedOutline": {
                                      borderColor: "#d0d0d0",
                                      borderWidth: "1px",
                                    },
                                    "&:hover .MuiOutlinedInput-notchedOutline":
                                      {
                                        borderColor: "#1976d2",
                                      },
                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                      {
                                        borderColor: "#1976d2",
                                        borderWidth: "2px",
                                      },
                                  }}
                                />
                              </Box>
                              <Box
                                sx={{
                                  padding: "8px 16px",
                                  backgroundColor: "white",
                                  display: "flex",
                                  alignItems: "center",
                                  minHeight: "56px",
                                  borderBottom:
                                    index <
                                    (groupRows[group.id]?.length || 1) - 1
                                      ? "1px solid #e0e0e0"
                                      : "none",
                                }}
                              >
                                <TextField
                                  size="small"
                                  placeholder="Nhập"
                                  value={getRowValue(
                                    group.id,
                                    rowId,
                                    "duration"
                                  )}
                                  onChange={(e) =>
                                    updateRowValue(
                                      group.id,
                                      rowId,
                                      "duration",
                                      e.target.value
                                    )
                                  }
                                  fullWidth
                                  sx={{
                                    "& .MuiOutlinedInput-notchedOutline": {
                                      borderColor: "#d0d0d0",
                                      borderWidth: "1px",
                                    },
                                    "&:hover .MuiOutlinedInput-notchedOutline":
                                      {
                                        borderColor: "#1976d2",
                                      },
                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                      {
                                        borderColor: "#1976d2",
                                        borderWidth: "2px",
                                      },
                                  }}
                                />
                              </Box>
                            </React.Fragment>
                          ))}
                        </Box>
                      </Paper>

                      {/* Dấu "-" cho mỗi row - chỉ hiển thị khi có từ 2 rows trở lên */}
                      {(groupRows[group.id] || [1]).length > 1 &&
                        (groupRows[group.id] || [1]).map((rowId, index) => (
                          <IconButton
                            key={`remove-${rowId}`}
                            size="small"
                            onClick={() => handleRemoveRow(group.id, rowId)}
                            sx={{
                              position: "absolute",
                              right: -12,
                              top: 48 + index * 56 + 16, // 48px cho header + 56px cho mỗi row + 16px để căn giữa
                              backgroundColor: "#D9D9D9",
                              color: "#FFFFFF",
                              width: 24,
                              height: 24,
                              borderRadius: 2,
                              "&:hover": {
                                backgroundColor: "#bbdefb",
                              },
                            }}
                          >
                            <RemoveIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        ))}
                    </Box>
                  </Box>
                ))}
              </Box>

              {/* Phần Cảnh báo */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 500,
                      fontSize: "15px",
                      fontFamily: "Roboto",
                      color: "#000000",
                      mr: 2,
                    }}
                  >
                    Cảnh báo
                  </Typography>
                  <Box
                    sx={{ flex: 1, height: "1px", backgroundColor: "#e0e0e0" }}
                  />
                </Box>

                {/* Tabs */}
                <Box sx={{ mb: 2 }}>
                  <Tabs
                    value={alertTab}
                    onChange={(_, newValue) => setAlertTab(newValue)}
                    sx={{
                      "& .MuiTab-root": {
                        backgroundColor: "#F4F4F4",
                        color: "#666",
                        fontWeight: 400,
                        fontSize: "15px",
                        textTransform: "none",
                        minHeight: "32px",
                        border: "1px solid #e0e0e0",
                        borderBottom: "none",
                        borderRadius: "4px 4px 0 0",
                        marginRight: "4px",
                        "&.Mui-selected": {
                          backgroundColor: "#BCD7FF",
                          color: "#000",
                          borderColor: "#BCD7FF",
                        },
                        "&:hover": {
                          backgroundColor: "#E8E8E8",
                        },
                      },
                      "& .MuiTabs-indicator": {
                        backgroundColor: "#BCD7FF",
                        height: "3px",
                      },
                    }}
                  >
                    <Tab label="Nhật ký" />
                    <Tab label="Tin nhắn" />
                    <Tab label="Email" />
                    <Tab label="Đèn" />
                  </Tabs>
                </Box>

                {/* Nội dung tab */}
                {alertTab === 0 && (
                  <Box
                    sx={{
                      border: "1px solid #e0e0e0",
                      borderRadius: "8px",
                      padding: "16px",
                      backgroundColor: "#fafafa",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                      Log:
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      placeholder="Nhập thông tin"
                      variant="outlined"
                      value={formValues.log}
                      onChange={(e) =>
                        setFormValues({ ...formValues, log: e.target.value })
                      }
                      sx={{
                        mb: 2,
                        "& .MuiOutlinedInput-root": {
                          backgroundColor: "white",
                          "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#1976d2",
                          },
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#1976d2",
                            borderWidth: "2px",
                          },
                        },
                      }}
                    />
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Checkbox
                        checked={formValues.invalid}
                        onChange={(e) =>
                          setFormValues({
                            ...formValues,
                            invalid: e.target.checked,
                          })
                        }
                        sx={{
                          "&.Mui-checked": {
                            color: "#1976d2",
                          },
                        }}
                      />
                      <Typography variant="body2">
                        Đánh dấu "Invalid"
                      </Typography>
                    </Box>
                  </Box>
                )}

                {/* Tab Tin nhắn */}
                {alertTab === 1 && (
                  <Box
                    sx={{
                      border: "1px solid #e0e0e0",
                      borderRadius: "8px",
                      padding: "16px",
                      backgroundColor: "#fafafa",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                    }}
                  >
                    {/* Nhóm */}
                    <Box
                      sx={{
                        mb: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500, minWidth: "80px" }}
                      >
                        Nhóm:
                      </Typography>
                      <TextField
                        size="small"
                        placeholder="Nhập thông tin"
                        variant="outlined"
                        value={messageValues.group}
                        onChange={(e) =>
                          setMessageValues({
                            ...messageValues,
                            group: e.target.value,
                          })
                        }
                        sx={{
                          flex: 1,
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: "white",
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                              borderWidth: "2px",
                            },
                          },
                        }}
                      />
                    </Box>

                    {/* Nội dung */}
                    <Box sx={{ mb: 2 }}>
                      <Typography
                        variant="body2"
                        sx={{ mb: 1, fontWeight: 500 }}
                      >
                        Nội dung:
                      </Typography>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        placeholder="Nhập thông tin"
                        variant="outlined"
                        value={messageValues.content}
                        onChange={(e) =>
                          setMessageValues({
                            ...messageValues,
                            content: e.target.value,
                          })
                        }
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: "white",
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                              borderWidth: "2px",
                            },
                          },
                        }}
                      />
                    </Box>

                    {/* Nhắc lại */}
                    <Box sx={{ mb: 2 }}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Checkbox
                          checked={messageValues.repeat}
                          onChange={(e) =>
                            setMessageValues({
                              ...messageValues,
                              repeat: e.target.checked,
                            })
                          }
                          sx={{
                            "&.Mui-checked": {
                              color: "#1976d2",
                            },
                          }}
                        />
                        <Typography variant="body2">Nhắc lại</Typography>
                      </Box>
                    </Box>

                    {/* Số lần và Nhắc lại sau */}
                    <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                      <Box
                        sx={{
                          flex: 1,
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, minWidth: "80px" }}
                        >
                          Số lần:
                        </Typography>
                        <TextField
                          size="small"
                          placeholder="Nhập"
                          variant="outlined"
                          value={messageValues.times}
                          onChange={(e) =>
                            setMessageValues({
                              ...messageValues,
                              times: e.target.value,
                            })
                          }
                          sx={{
                            flex: 1,
                            "& .MuiOutlinedInput-root": {
                              backgroundColor: "white",
                              "&:hover .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#1976d2",
                              },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                {
                                  borderColor: "#1976d2",
                                  borderWidth: "2px",
                                },
                            },
                          }}
                        />
                      </Box>
                      <Box
                        sx={{
                          flex: 1,
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, minWidth: "120px" }}
                        >
                          Nhắc lại sau (phút):
                        </Typography>
                        <TextField
                          size="small"
                          placeholder="Nhập"
                          variant="outlined"
                          value={messageValues.repeatAfter}
                          onChange={(e) =>
                            setMessageValues({
                              ...messageValues,
                              repeatAfter: e.target.value,
                            })
                          }
                          sx={{
                            flex: 1,
                            "& .MuiOutlinedInput-root": {
                              backgroundColor: "white",
                              "&:hover .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#1976d2",
                              },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                {
                                  borderColor: "#1976d2",
                                  borderWidth: "2px",
                                },
                            },
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Sử dụng cảnh báo */}
                    <Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Checkbox
                          checked={messageValues.useAlert}
                          onChange={(e) =>
                            setMessageValues({
                              ...messageValues,
                              useAlert: e.target.checked,
                            })
                          }
                          sx={{
                            "&.Mui-checked": {
                              color: "#1976d2",
                            },
                          }}
                        />
                        <Typography variant="body2">
                          Sử dụng cảnh báo
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                )}

                {/* Tab Email */}
                {alertTab === 2 && (
                  <Box
                    sx={{
                      border: "1px solid #e0e0e0",
                      borderRadius: "8px",
                      padding: "16px",
                      backgroundColor: "#fafafa",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                    }}
                  >
                    {/* Nhóm */}
                    <Box
                      sx={{
                        mb: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500, minWidth: "80px" }}
                      >
                        Nhóm:
                      </Typography>
                      <TextField
                        size="small"
                        placeholder="Nhập thông tin"
                        variant="outlined"
                        value={emailValues.group}
                        onChange={(e) =>
                          setEmailValues({
                            ...emailValues,
                            group: e.target.value,
                          })
                        }
                        sx={{
                          flex: 1,
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: "white",
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                              borderWidth: "2px",
                            },
                          },
                        }}
                      />
                    </Box>

                    {/* Tiêu đề */}
                    <Box
                      sx={{
                        mb: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500, minWidth: "80px" }}
                      >
                        Tiêu đề:
                      </Typography>
                      <TextField
                        size="small"
                        placeholder="Nhập thông tin"
                        variant="outlined"
                        value={emailValues.subject}
                        onChange={(e) =>
                          setEmailValues({
                            ...emailValues,
                            subject: e.target.value,
                          })
                        }
                        sx={{
                          flex: 1,
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: "white",
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                              borderWidth: "2px",
                            },
                          },
                        }}
                      />
                    </Box>

                    {/* Nội dung */}
                    <Box sx={{ mb: 2 }}>
                      <Typography
                        variant="body2"
                        sx={{ mb: 1, fontWeight: 500 }}
                      >
                        Nội dung:
                      </Typography>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        placeholder="Nhập thông tin"
                        variant="outlined"
                        value={emailValues.content}
                        onChange={(e) =>
                          setEmailValues({
                            ...emailValues,
                            content: e.target.value,
                          })
                        }
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: "white",
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#1976d2",
                              borderWidth: "2px",
                            },
                          },
                        }}
                      />
                    </Box>

                    {/* Nhắc lại */}
                    <Box sx={{ mb: 2 }}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Checkbox
                          checked={emailValues.repeat}
                          onChange={(e) =>
                            setEmailValues({
                              ...emailValues,
                              repeat: e.target.checked,
                            })
                          }
                          sx={{
                            "&.Mui-checked": {
                              color: "#1976d2",
                            },
                          }}
                        />
                        <Typography variant="body2">Nhắc lại</Typography>
                      </Box>
                    </Box>

                    {/* Số lần và Nhắc lại sau */}
                    <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                      <Box
                        sx={{
                          flex: 1,
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, minWidth: "80px" }}
                        >
                          Số lần:
                        </Typography>
                        <TextField
                          size="small"
                          placeholder="Nhập"
                          variant="outlined"
                          value={emailValues.times}
                          onChange={(e) =>
                            setEmailValues({
                              ...emailValues,
                              times: e.target.value,
                            })
                          }
                          sx={{
                            flex: 1,
                            "& .MuiOutlinedInput-root": {
                              backgroundColor: "white",
                              "&:hover .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#1976d2",
                              },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                {
                                  borderColor: "#1976d2",
                                  borderWidth: "2px",
                                },
                            },
                          }}
                        />
                      </Box>
                      <Box
                        sx={{
                          flex: 1,
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, minWidth: "120px" }}
                        >
                          Nhắc lại sau (phút):
                        </Typography>
                        <TextField
                          size="small"
                          placeholder="Nhập"
                          variant="outlined"
                          value={emailValues.repeatAfter}
                          onChange={(e) =>
                            setEmailValues({
                              ...emailValues,
                              repeatAfter: e.target.value,
                            })
                          }
                          sx={{
                            flex: 1,
                            "& .MuiOutlinedInput-root": {
                              backgroundColor: "white",
                              "&:hover .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#1976d2",
                              },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                {
                                  borderColor: "#1976d2",
                                  borderWidth: "2px",
                                },
                            },
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Sử dụng cảnh báo */}
                    <Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Checkbox
                          checked={emailValues.useAlert}
                          onChange={(e) =>
                            setEmailValues({
                              ...emailValues,
                              useAlert: e.target.checked,
                            })
                          }
                          sx={{
                            "&.Mui-checked": {
                              color: "#1976d2",
                            },
                          }}
                        />
                        <Typography variant="body2">
                          Sử dụng cảnh báo
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                )}

                {/* Tab Đèn */}
                {alertTab === 3 && (
                  <Box
                    sx={{
                      border: "1px solid #e0e0e0",
                      borderRadius: "8px",
                      padding: "16px",
                      backgroundColor: "#fafafa",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                    }}
                  >
                    {/* Đèn */}
                    <Box
                      sx={{
                        mb: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500, minWidth: "80px" }}
                      >
                        Đèn:
                      </Typography>
                      <FormControl size="small" sx={{ flex: 1 }}>
                        <Select
                          value={lightValues.light}
                          onChange={(e) =>
                            setLightValues({
                              ...lightValues,
                              light: e.target.value,
                            })
                          }
                          displayEmpty
                          renderValue={(selected) => {
                            if (selected === "") {
                              return (
                                <span style={{ color: "#999" }}>Chọn đèn</span>
                              );
                            }
                            return selected;
                          }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              backgroundColor: "white",
                              "&:hover .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#1976d2",
                              },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                {
                                  borderColor: "#1976d2",
                                  borderWidth: "2px",
                                },
                            },
                          }}
                        >
                          <MenuItem value="">Chọn đèn</MenuItem>
                          <MenuItem value="den1">Đèn 1</MenuItem>
                          <MenuItem value="den2">Đèn 2</MenuItem>
                          <MenuItem value="den3">Đèn 3</MenuItem>
                          <MenuItem value="den4">Đèn 4</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>

                    {/* Tầng đèn */}
                    <Box sx={{ mb: 2 }}>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500, mb: 1 }}
                      >
                        Tầng đèn:
                      </Typography>
                      <Box sx={{ display: "flex", gap: 2 }}>
                        {/* Tầng 1 - Đỏ */}
                        <FormControl size="small" sx={{ flex: 1 }}>
                          <Select
                            value={lightValues.floor1}
                            onChange={(e) =>
                              setLightValues({
                                ...lightValues,
                                floor1: e.target.value,
                              })
                            }
                            displayEmpty
                            sx={{
                              backgroundColor: "#ff4444",
                              "& .MuiOutlinedInput-root": {
                                backgroundColor: "#ff4444",
                                color: "white",
                                "& .MuiSelect-icon": {
                                  color: "white",
                                },
                              },
                              "& .MuiSelect-select": {
                                color: "white",
                              },
                            }}
                          >
                            <MenuItem value="" sx={{ color: "black" }}>
                              Chọn
                            </MenuItem>
                            <MenuItem value="on" sx={{ color: "black" }}>
                              On
                            </MenuItem>
                            <MenuItem value="off" sx={{ color: "black" }}>
                              Off
                            </MenuItem>
                            <MenuItem value="flash" sx={{ color: "black" }}>
                              Flash
                            </MenuItem>
                            <MenuItem value="none" sx={{ color: "black" }}>
                              None
                            </MenuItem>
                          </Select>
                        </FormControl>

                        {/* Tầng 2 - Vàng */}
                        <FormControl size="small" sx={{ flex: 1 }}>
                          <Select
                            value={lightValues.floor2}
                            onChange={(e) =>
                              setLightValues({
                                ...lightValues,
                                floor2: e.target.value,
                              })
                            }
                            displayEmpty
                            sx={{
                              backgroundColor: "#ffaa00",
                              "& .MuiOutlinedInput-root": {
                                backgroundColor: "#ffaa00",
                                color: "white",
                                "& .MuiSelect-icon": {
                                  color: "white",
                                },
                              },
                              "& .MuiSelect-select": {
                                color: "white",
                              },
                            }}
                          >
                            <MenuItem value="" sx={{ color: "black" }}>
                              Chọn
                            </MenuItem>
                            <MenuItem value="on" sx={{ color: "black" }}>
                              On
                            </MenuItem>
                            <MenuItem value="off" sx={{ color: "black" }}>
                              Off
                            </MenuItem>
                            <MenuItem value="flash" sx={{ color: "black" }}>
                              Flash
                            </MenuItem>
                            <MenuItem value="none" sx={{ color: "black" }}>
                              None
                            </MenuItem>
                          </Select>
                        </FormControl>

                        {/* Tầng 3 - Xanh */}
                        <FormControl size="small" sx={{ flex: 1 }}>
                          <Select
                            value={lightValues.floor3}
                            onChange={(e) =>
                              setLightValues({
                                ...lightValues,
                                floor3: e.target.value,
                              })
                            }
                            displayEmpty
                            sx={{
                              backgroundColor: "#44aa44",
                              "& .MuiOutlinedInput-root": {
                                backgroundColor: "#44aa44",
                                color: "white",
                                "& .MuiSelect-icon": {
                                  color: "white",
                                },
                              },
                              "& .MuiSelect-select": {
                                color: "white",
                              },
                            }}
                          >
                            <MenuItem value="" sx={{ color: "black" }}>
                              Chọn
                            </MenuItem>
                            <MenuItem value="on" sx={{ color: "black" }}>
                              On
                            </MenuItem>
                            <MenuItem value="off" sx={{ color: "black" }}>
                              Off
                            </MenuItem>
                            <MenuItem value="flash" sx={{ color: "black" }}>
                              Flash
                            </MenuItem>
                            <MenuItem value="none" sx={{ color: "black" }}>
                              None
                            </MenuItem>
                          </Select>
                        </FormControl>

                        {/* Tầng 4 - Trắng */}
                        <FormControl size="small" sx={{ flex: 1 }}>
                          <Select
                            value={lightValues.floor4}
                            onChange={(e) =>
                              setLightValues({
                                ...lightValues,
                                floor4: e.target.value,
                              })
                            }
                            displayEmpty
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                backgroundColor: "white",
                                border: "1px solid #e0e0e0",
                                "&:hover .MuiOutlinedInput-notchedOutline": {
                                  borderColor: "#1976d2",
                                },
                                "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                  {
                                    borderColor: "#1976d2",
                                    borderWidth: "2px",
                                  },
                              },
                            }}
                          >
                            <MenuItem value="" sx={{ color: "black" }}>
                              Chọn
                            </MenuItem>
                            <MenuItem value="on" sx={{ color: "black" }}>
                              On
                            </MenuItem>
                            <MenuItem value="off" sx={{ color: "black" }}>
                              Off
                            </MenuItem>
                            <MenuItem value="flash" sx={{ color: "black" }}>
                              Flash
                            </MenuItem>
                            <MenuItem value="none" sx={{ color: "black" }}>
                              None
                            </MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                    </Box>

                    {/* Sử dụng cảnh báo */}
                    <Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Checkbox
                          checked={lightValues.useAlert}
                          onChange={(e) =>
                            setLightValues({
                              ...lightValues,
                              useAlert: e.target.checked,
                            })
                          }
                          sx={{
                            "&.Mui-checked": {
                              color: "#1976d2",
                            },
                          }}
                        />
                        <Typography variant="body2">
                          Sử dụng cảnh báo
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                )}
              </Box>
            </>
          )}
        </DialogContent>

        {/* Nút hành động */}
        <Box
          sx={{
            display: "flex",
            gap: 2,
            justifyContent:
              modalMode === "inherit" ? "space-between" : "space-between",
            position: "absolute",
            bottom: 24,
            left: 24,
            right: 24,
          }}
        >
          {modalMode === "inherit" ? (
            <>
              <Button
                variant="contained"
                onClick={() => {
                  setShowEditModal(false);
                }}
                sx={{
                  backgroundColor: "#1677FF",
                  color: "white",
                  "&:hover": {
                    backgroundColor: "#0958d9",
                  },
                }}
              >
                Có
              </Button>
              <Button
                variant="contained"
                onClick={() => setShowEditModal(false)}
                sx={{
                  backgroundColor: "#f44336",
                  color: "white",
                  "&:hover": {
                    backgroundColor: "#d32f2f",
                  },
                }}
              >
                Không
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="contained"
                disabled={!isFormComplete()}
                onClick={() => {
                  if (modalMode === "edit") {
                    handleCreateAlertCondition();
                  } else {
                    setShowEditModal(false);
                  }
                }}
                sx={{
                  backgroundColor: isFormComplete() ? "#1677FF" : "#D9D9D9",
                  color: isFormComplete() ? "white" : "#666666",
                  "&:hover": {
                    backgroundColor: isFormComplete() ? "#0958d9" : "#D9D9D9",
                  },
                  "&.Mui-disabled": {
                    backgroundColor: "#D9D9D9",
                    color: "#666666",
                  },
                }}
              >
                Tạo mới
              </Button>
              <Button
                variant="contained"
                onClick={handleReset}
                sx={{
                  backgroundColor: "#f44336",
                  "&:hover": {
                    backgroundColor: "#d32f2f",
                  },
                }}
              >
                Tải lại
              </Button>
            </>
          )}
        </Box>
      </Dialog>

      {/* Modal Chi tiết điều kiện cảnh báo */}
      <Dialog
        open={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        maxWidth={false}
        fullWidth={false}
        PaperProps={{
          sx: {
            position: "fixed",
            top: 0,
            right: 0,
            bottom: 0,
            margin: 0,
            width: "900px",
            maxHeight: "100vh",
            borderRadius: 0,
            backgroundColor: "white",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 24px",
            borderBottom: "1px solid #e0e0e0",
            backgroundColor: "#BCD7FF",
            height: "59px",
            fontWeight: 600,
            fontSize: "1.25rem",
          }}
        >
          Chi tiết điều kiện cảnh báo
          <IconButton
            onClick={() => setShowDetailModal(false)}
            sx={{ color: "#666" }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            padding: "24px",
            overflow: "auto",
          }}
        >
          {/* Phần Điều kiện */}
          <Box sx={{ mb: 3, pb: 3, borderBottom: "1px solid #e0e0e0" }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 500,
                  fontSize: "15px",
                  fontFamily: "Roboto",
                  color: "#000000",
                  mr: 2,
                }}
              >
                Điều kiện
              </Typography>
              <Box
                sx={{ flex: 1, height: "1px", backgroundColor: "#e0e0e0" }}
              />
            </Box>

            {/* Bảng điều kiện */}
            <Paper
              sx={{
                border: "1px solid #e0e0e0",
                borderRadius: 1,
                overflow: "hidden",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#F0F0F0",
                          padding: "12px 16px",
                          fontSize: "0.875rem",
                          textAlign: "center",
                        }}
                      >
                        Nhóm
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#F0F0F0",
                          padding: "12px 16px",
                          fontSize: "0.875rem",
                        }}
                      >
                        Thông số
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#F0F0F0",
                          padding: "12px 16px",
                          fontSize: "0.875rem",
                          textAlign: "center",
                        }}
                      >
                        Điều kiện
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#F0F0F0",
                          padding: "12px 16px",
                          fontSize: "0.875rem",
                          textAlign: "right",
                        }}
                      >
                        Giá trị
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#F0F0F0",
                          padding: "12px 16px",
                          fontSize: "0.875rem",
                          textAlign: "right",
                        }}
                      >
                        Ít nhất (s)
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {alertConditionDetailLoading ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          sx={{ textAlign: "center", padding: "20px" }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Đang tải chi tiết điều kiện cảnh báo...
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : selectedAlertConditions.length > 0 ? (
                      selectedAlertConditions.map((condition, index) => (
                        <TableRow key={index}>
                          <TableCell
                            sx={{
                              padding: "12px 16px",
                              fontSize: "0.875rem",
                              textAlign: "center",
                            }}
                          >
                            {condition.group}
                          </TableCell>
                          <TableCell
                            sx={{
                              padding: "12px 16px",
                              fontSize: "0.875rem",
                            }}
                          >
                            {condition.property}
                          </TableCell>
                          <TableCell
                            sx={{
                              padding: "12px 16px",
                              fontSize: "0.875rem",
                              textAlign: "center",
                            }}
                          >
                            {condition.operator}
                          </TableCell>
                          <TableCell
                            sx={{
                              padding: "12px 16px",
                              fontSize: "0.875rem",
                              textAlign: "right",
                            }}
                          >
                            {condition.value}
                          </TableCell>
                          <TableCell
                            sx={{
                              padding: "12px 16px",
                              fontSize: "0.875rem",
                              textAlign: "right",
                            }}
                          >
                            {condition.atLeast}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          sx={{ textAlign: "center", padding: "20px" }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Không có thông tin chi tiết cho thông số này
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            {/* Ghi chú */}
            <Typography
              variant="body2"
              sx={{
                color: "#FF0000",
                fontSize: "0.875rem",
                mt: 2,
                fontStyle: "italic",
              }}
            >
              * Chú thích: Cùng nhóm là điều kiện AND (VÀ), khác nhóm là điều
              kiện OR (HOẶC)
            </Typography>
          </Box>

          {/* Phần Cảnh báo */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 500,
                  fontSize: "15px",
                  fontFamily: "Roboto",
                  color: "#000000",
                  mr: 2,
                }}
              >
                Cảnh báo
              </Typography>
              <Box
                sx={{ flex: 1, height: "1px", backgroundColor: "#e0e0e0" }}
              />
            </Box>

            {/* Tabs */}
            <Box sx={{ mb: 2 }}>
              <Tabs
                value={alertTab}
                onChange={(_, newValue) => setAlertTab(newValue)}
                sx={{
                  "& .MuiTab-root": {
                    backgroundColor: "#F4F4F4",
                    color: "#666",
                    fontWeight: 400,
                    fontSize: "15px",
                    textTransform: "none",
                    minHeight: "32px",
                    border: "1px solid #e0e0e0",
                    borderBottom: "none",
                    borderRadius: "4px 4px 0 0",
                    marginRight: "4px",
                    "&.Mui-selected": {
                      backgroundColor: "#BCD7FF",
                      color: "#000",
                      borderColor: "#BCD7FF",
                    },
                    "&:hover": {
                      backgroundColor: "#E8E8E8",
                    },
                  },
                  "& .MuiTabs-indicator": {
                    backgroundColor: "#BCD7FF",
                    height: "3px",
                  },
                }}
              >
                <Tab label="Nhật ký" />
                <Tab label="Tin nhắn" />
                <Tab label="Email" />
                <Tab label="Đèn" />
              </Tabs>
            </Box>

            {/* Nội dung tab Nhật ký */}
            {alertTab === 0 && (
              <Box
                sx={{
                  border: "1px solid #e0e0e0",
                  borderRadius: "8px",
                  padding: "16px",
                  backgroundColor: "#fafafa",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                }}
              >
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Log:
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Nhập thông tin"
                  variant="outlined"
                  value={(() => {
                    // For now, return empty string since API doesn't provide log data
                    // This can be enhanced when backend provides log information
                    return "";
                  })()}
                  InputProps={{
                    readOnly: true,
                  }}
                  sx={{
                    mb: 2,
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "white",
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#1976d2",
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#1976d2",
                        borderWidth: "2px",
                      },
                    },
                  }}
                />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Checkbox
                    checked={false}
                    disabled
                    sx={{
                      "&.Mui-checked": {
                        color: "#1976d2",
                      },
                    }}
                  />
                  <Typography variant="body2">Đánh dấu "Invalid"</Typography>
                </Box>
              </Box>
            )}

            {/* Tab Tin nhắn */}
            {alertTab === 1 && (
              <Box
                sx={{
                  border: "1px solid #e0e0e0",
                  borderRadius: "8px",
                  padding: "16px",
                  backgroundColor: "#fafafa",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                }}
              >
                {(() => {
                  // For now, show message that no message configuration is available
                  // This can be enhanced when backend provides message data
                  return (
                    <Typography
                      variant="body2"
                      sx={{ color: "#666", fontStyle: "italic" }}
                    >
                      Chưa có cấu hình tin nhắn cho thông số này.
                    </Typography>
                  );
                })()}
              </Box>
            )}

            {/* Tab Email */}
            {alertTab === 2 && (
              <Box
                sx={{
                  border: "1px solid #e0e0e0",
                  borderRadius: "8px",
                  padding: "16px",
                  backgroundColor: "#fafafa",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                }}
              >
                {(() => {
                  // For now, show message that no email configuration is available
                  // This can be enhanced when backend provides email data
                  return (
                    <Typography
                      variant="body2"
                      sx={{ color: "#666", fontStyle: "italic" }}
                    >
                      Chưa có cấu hình email cho thông số này.
                    </Typography>
                  );
                })()}
              </Box>
            )}

            {/* Tab Đèn */}
            {alertTab === 3 && (
              <Box
                sx={{
                  border: "1px solid #e0e0e0",
                  borderRadius: "8px",
                  padding: "16px",
                  backgroundColor: "#fafafa",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                }}
              >
                {(() => {
                  // For now, show message that no light configuration is available
                  // This can be enhanced when backend provides light data
                  return (
                    <Typography
                      variant="body2"
                      sx={{ color: "#666", fontStyle: "italic" }}
                    >
                      Chưa có cấu hình đèn cho thông số này.
                    </Typography>
                  );
                })()}
              </Box>
            )}
          </Box>
        </DialogContent>
      </Dialog>

      {/* Modal Xác nhận xóa */}
      <Dialog
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        maxWidth={false}
        fullWidth={false}
        PaperProps={{
          sx: {
            position: "fixed",
            top: 0,
            right: 0,
            bottom: 0,
            margin: 0,
            width: "600px",
            maxHeight: "100vh",
            borderRadius: 0,
            backgroundColor: "white",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 24px",
            backgroundColor: "#BCD7FF",
            borderBottom: "1px solid #e0e0e0",
            height: "59px",
            fontWeight: 600,
            fontSize: "1.25rem",
            color: "#000000",
          }}
        >
          Xóa điều kiện cảnh báo
          <IconButton
            onClick={() => setShowDeleteModal(false)}
            sx={{ color: "#000000" }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            padding: "24px",
            backgroundColor: "#FFFFFF",
          }}
        >
          <Typography
            variant="body1"
            sx={{ color: "#000000", lineHeight: 1.6 }}
          >
            Bạn có chắc chắn muốn xóa điều kiện cảnh báo về{" "}
            <span style={{ color: "#1677FF", fontWeight: 500 }}>
              {selectedParameterName === "Điều kiện Chung"
                ? selectedParameterInModal || "Nhiệt độ nội áp trái"
                : selectedParameterName || "Nhiệt độ nội áp trái"}
            </span>{" "}
            của {filterType === "Đường ống" ? "đường ống" : "lò nhiệt"}{" "}
            <span style={{ color: "#1677FF", fontWeight: 500 }}>
              {selectedOven
                ? filterType === "Đường ống"
                  ? pipes.find((p) => p.id === selectedOven)?.description ||
                    `Pipeline ${String(selectedOven).padStart(3, "0")}`
                  : ovens.find((o) => o.id === selectedOven)?.name ||
                    `Oven ${String(selectedOven).padStart(3, "0")}`
                : filterType === "Đường ống"
                ? "Pipeline 001"
                : "Oven 001"}
            </span>{" "}
            không?
          </Typography>
        </DialogContent>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            padding: "16px 24px",
            backgroundColor: "#FFFFFF",
            borderTop: "1px solid #e0e0e0",
            justifyContent: "space-between",
          }}
        >
          <Button
            variant="contained"
            onClick={handleDeleteAlertCondition}
            sx={{
              backgroundColor: "#1677FF",
              color: "white",
              "&:hover": {
                backgroundColor: "#0958d9",
              },
            }}
          >
            Có
          </Button>
          <Button
            variant="contained"
            onClick={() => setShowDeleteModal(false)}
            sx={{
              backgroundColor: "#f44336",
              color: "white",
              "&:hover": {
                backgroundColor: "#d32f2f",
              },
            }}
          >
            Không
          </Button>
        </Box>
      </Dialog>

      {/* Alert Message */}
      <AlertMessage
        open={open}
        onClose={onClose}
        message={message}
        severity={severity}
        autoHideDuration={autoHideDuration}
      />
    </Box>
  );
};

export default AlertConditionScreen;
