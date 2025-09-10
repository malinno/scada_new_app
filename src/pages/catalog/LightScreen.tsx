import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Typography,
  IconButton,
  TextField,
  Select,
  MenuItem,
  FormControl,
  Button,
  Popover,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Radio,
  RadioGroup,
  FormControlLabel,
  InputAdornment,
} from "@mui/material";
import {
  FilterAlt as FilterIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Close as CloseIcon,
  Visibility,
  VisibilityOff,
  SwapHoriz as StatusChangeIcon,
} from "@mui/icons-material";
import { SignalTowerApi } from "../../api";
import type { SignalTower, SignalTowerExData } from "../../api";
import { useAlertMessage } from "../../hooks/useAlertMessage";
import AlertMessage from "../../components/common/AlertMessage";

const LightScreen: React.FC = () => {
  const [signalTowers, setSignalTowers] = useState<SignalTower[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [filterAnchorEl, setFilterAnchorEl] =
    useState<HTMLButtonElement | null>(null);
  const [filterData, setFilterData] = useState({
    uuid: "",
    provider: "",
    type: "",
    status: "",
  });
  const [isSearching, setIsSearching] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isStatusChangeMode, setIsStatusChangeMode] = useState(false);
  const [isDetailMode, setIsDetailMode] = useState(false);
  const [originalFormData, setOriginalFormData] = useState({
    uuid: "",
    name: "",
    provider: "",
    type: "",
    description: "",
    // ETN settings
    ip: "",
    port: "",
    // Relay settings
    com: "",
    baudRate: "",
    // Wifi settings
    mqtt: "",
    username: "",
    password: "",
    topic: "",
  });
  const [addFormData, setAddFormData] = useState({
    uuid: "",
    name: "",
    provider: "",
    type: "",
    description: "",
    // ETN settings
    ip: "",
    port: "",
    // Relay settings
    com: "",
    baudRate: "",
    // Wifi settings
    mqtt: "",
    username: "",
    password: "",
    topic: "",
  });
  const [isCreating, setIsCreating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [statusChangeNote, setStatusChangeNote] = useState("");

  // Alert message hook
  const {
    open: alertOpen,
    message: alertMessage,
    severity: alertSeverity,
    autoHideDuration: alertAutoHide,
    onClose: alertOnClose,
  } = useAlertMessage();

  // Function to show alert
  const showAlert = (data: {
    message: string;
    severity: "success" | "error" | "warning" | "info";
    autoHideDuration?: number;
  }) => {
    // Create custom event to trigger alert
    const event = new CustomEvent("alertReceived", { detail: data });
    window.dispatchEvent(event);
  };

  useEffect(() => {
    fetchSignalTowers();
  }, []);

  const fetchSignalTowers = async () => {
    try {
      setLoading(true);

      // Gọi API thật
      const data = await SignalTowerApi.getSignalTowers();
      setSignalTowers(data);
    } catch (error) {
      console.error("Error fetching signal towers:", error);
      setSignalTowers([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle individual checkbox - only allow one selection
  const handleSelectItem = (id: number) => {
    setSelectedItem((prev) => {
      // If clicking the same item, deselect it
      if (prev === id) {
        return null;
      }
      // Otherwise, select this item (deselects any previous selection)
      return id;
    });
  };

  // Handle filter toggle
  const handleFilterClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleFilterClose = () => {
    setFilterAnchorEl(null);
  };

  // Handle filter input changes
  const handleFilterChange = (field: string, value: string) => {
    setFilterData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle filter apply
  const handleApplyFilter = async () => {
    try {
      setIsSearching(true);

      // Prepare search parameters
      const searchParams: {
        uuid?: string;
        providerId?: number;
        typeId?: number;
        isActive?: boolean;
      } = {};

      // Add uuid if provided
      if (filterData.uuid.trim()) {
        searchParams.uuid = filterData.uuid.trim();
      }

      // Add providerId if provided
      if (filterData.provider) {
        const providerMap: { [key: string]: number } = {
          Patlite: 0,
          QLight: 1,
          Daco: 2,
        };
        searchParams.providerId = providerMap[filterData.provider];
      }

      // Add typeId if provided
      if (filterData.type) {
        const typeMap: { [key: string]: number } = {
          ETN: 0,
          USB: 1,
          Relay: 2,
          Wifi: 3,
        };
        searchParams.typeId = typeMap[filterData.type];
      }

      // Add isActive if provided
      if (filterData.status) {
        searchParams.isActive = filterData.status === "Sử dụng";
      }

      // Call search API
      const searchResults = await SignalTowerApi.searchSignalTowers(
        searchParams
      );

      // Update displayed towers with search results
      setSignalTowers(searchResults);
    } catch (error) {
      console.error("Error searching signal towers:", error);
      // Optionally show error message to user
    } finally {
      setIsSearching(false);
      handleFilterClose();
    }
  };

  // Handle clear filter
  const handleClearFilter = async () => {
    try {
      setIsSearching(true);

      // Reset filter values
      setFilterData({
        uuid: "",
        provider: "",
        type: "",
        status: "",
      });

      // Fetch all signal towers again
      const allTowersData = await SignalTowerApi.getSignalTowers();
      setSignalTowers(allTowersData);
    } catch (error) {
      console.error("Error clearing filter:", error);
    } finally {
      setIsSearching(false);
      handleFilterClose();
    }
  };

  // Since we're using API search, we don't need client-side filtering
  const filteredTowers = signalTowers;

  const open = Boolean(filterAnchorEl);

  // Handle add dialog
  const handleAddClick = () => {
    setIsEditMode(false);
    setIsStatusChangeMode(false);
    setIsDetailMode(false);
    setAddFormData({
      uuid: "",
      name: "",
      provider: "",
      type: "",
      description: "",
      ip: "",
      port: "",
      com: "",
      baudRate: "",
      mqtt: "",
      username: "",
      password: "",
      topic: "",
    });
    setOriginalFormData({
      uuid: "",
      name: "",
      provider: "",
      type: "",
      description: "",
      ip: "",
      port: "",
      com: "",
      baudRate: "",
      mqtt: "",
      username: "",
      password: "",
      topic: "",
    });
    setShowAddDialog(true);
  };

  // Handle edit dialog
  const handleEditClick = () => {
    if (!selectedItem) return;

    const selectedTower = signalTowers.find(
      (tower) => tower.id === selectedItem
    );
    if (!selectedTower) return;

    setIsEditMode(true);
    setIsStatusChangeMode(false);
    setIsDetailMode(false);

    // Map provider and type IDs to names
    const providerMap: { [key: number]: string } = {
      0: "Patlite",
      1: "QLight",
      2: "Daco",
    };

    const typeMap: { [key: number]: string } = {
      0: "ETN",
      1: "USB",
      2: "Relay",
      3: "Wifi",
    };

    const formData = {
      uuid: selectedTower.uuid,
      name: selectedTower.name,
      provider: providerMap[selectedTower.providerId] || "",
      type: typeMap[selectedTower.typeId] || "",
      description: selectedTower.description || "",
      ip: selectedTower.exData?.ip || "",
      port: selectedTower.exData?.port?.toString() || "",
      com: selectedTower.exData?.com || "",
      baudRate: selectedTower.exData?.baudRate?.toString() || "",
      mqtt: selectedTower.exData?.mqtt || "",
      username: selectedTower.exData?.username || "",
      password: selectedTower.exData?.password || "",
      topic: selectedTower.exData?.topic || "",
    };

    setAddFormData(formData);
    setOriginalFormData(formData);
    setShowAddDialog(true);
  };

  // Handle status change dialog
  const handleStatusChangeClick = () => {
    if (!selectedItem) return;

    const selectedTower = signalTowers.find(
      (tower) => tower.id === selectedItem
    );
    if (!selectedTower) return;

    setIsEditMode(false);
    setIsStatusChangeMode(true);
    setIsDetailMode(false);

    // Map provider and type IDs to names
    const providerMap: { [key: number]: string } = {
      0: "Patlite",
      1: "QLight",
      2: "Daco",
    };

    const typeMap: { [key: number]: string } = {
      0: "ETN",
      1: "USB",
      2: "Relay",
      3: "Wifi",
    };

    const formData = {
      uuid: selectedTower.uuid,
      name: selectedTower.name,
      provider: providerMap[selectedTower.providerId] || "",
      type: typeMap[selectedTower.typeId] || "",
      description: selectedTower.description || "",
      ip: selectedTower.exData?.ip || "",
      port: selectedTower.exData?.port?.toString() || "",
      com: selectedTower.exData?.com || "",
      baudRate: selectedTower.exData?.baudRate?.toString() || "",
      mqtt: selectedTower.exData?.mqtt || "",
      username: selectedTower.exData?.username || "",
      password: selectedTower.exData?.password || "",
      topic: selectedTower.exData?.topic || "",
    };

    setAddFormData(formData);
    setOriginalFormData(formData);
    setStatusChangeNote("");
    setShowAddDialog(true);
  };

  // Handle detail dialog
  const handleDetailClick = (towerId: number) => {
    const selectedTower = signalTowers.find((tower) => tower.id === towerId);
    if (!selectedTower) return;

    setIsEditMode(false);
    setIsStatusChangeMode(false);
    setIsDetailMode(true);

    // Map provider and type IDs to names
    const providerMap: { [key: number]: string } = {
      0: "Patlite",
      1: "QLight",
      2: "Daco",
    };

    const typeMap: { [key: number]: string } = {
      0: "ETN",
      1: "USB",
      2: "Relay",
      3: "Wifi",
    };

    const formData = {
      uuid: selectedTower.uuid,
      name: selectedTower.name,
      provider: providerMap[selectedTower.providerId] || "",
      type: typeMap[selectedTower.typeId] || "",
      description: selectedTower.description || "",
      ip: selectedTower.exData?.ip || "",
      port: selectedTower.exData?.port?.toString() || "",
      com: selectedTower.exData?.com || "",
      baudRate: selectedTower.exData?.baudRate?.toString() || "",
      mqtt: selectedTower.exData?.mqtt || "",
      username: selectedTower.exData?.username || "",
      password: selectedTower.exData?.password || "",
      topic: selectedTower.exData?.topic || "",
    };

    setAddFormData(formData);
    setOriginalFormData(formData);
    setStatusChangeNote("");
    setShowAddDialog(true);
  };

  const handleAddClose = () => {
    setShowAddDialog(false);
    setIsEditMode(false);
    setIsStatusChangeMode(false);
    setIsDetailMode(false);
    setAddFormData({
      uuid: "",
      name: "",
      provider: "",
      type: "",
      description: "",
      ip: "",
      port: "",
      com: "",
      baudRate: "",
      mqtt: "",
      username: "",
      password: "",
      topic: "",
    });
    setOriginalFormData({
      uuid: "",
      name: "",
      provider: "",
      type: "",
      description: "",
      ip: "",
      port: "",
      com: "",
      baudRate: "",
      mqtt: "",
      username: "",
      password: "",
      topic: "",
    });
    setStatusChangeNote("");
  };

  // Handle add form changes
  const handleAddFormChange = (field: string, value: string) => {
    setAddFormData((prev) => {
      const newData = {
        ...prev,
        [field]: value,
      };

      // If provider changes, reset type and clear type selection
      if (field === "provider") {
        newData.type = "";
        // Clear all settings when provider changes
        newData.ip = "";
        newData.port = "";
        newData.com = "";
        newData.baudRate = "";
        newData.mqtt = "";
        newData.username = "";
        newData.password = "";
        newData.topic = "";
      }

      // If type changes, clear settings for other types
      if (field === "type") {
        newData.ip = "";
        newData.port = "";
        newData.com = "";
        newData.baudRate = "";
        newData.mqtt = "";
        newData.username = "";
        newData.password = "";
        newData.topic = "";
      }

      return newData;
    });
  };

  // Get available types based on selected provider
  const getAvailableTypes = (provider: string) => {
    const typeMap: { [key: string]: string[] } = {
      QLight: ["ETN", "USB"],
      Patlite: ["ETN", "USB"],
      Daco: ["USB", "Relay", "Wifi"],
    };
    return typeMap[provider] || [];
  };

  // Check if all required fields are filled
  const isFormValid = () => {
    const basicValid =
      addFormData.uuid.trim() !== "" &&
      addFormData.name.trim() !== "" &&
      addFormData.provider !== "" &&
      addFormData.type !== "";

    // Check type-specific required fields
    if (addFormData.type === "ETN") {
      return (
        basicValid &&
        addFormData.ip.trim() !== "" &&
        addFormData.port.trim() !== ""
      );
    } else if (addFormData.type === "Relay") {
      return (
        basicValid &&
        addFormData.com.trim() !== "" &&
        addFormData.baudRate.trim() !== ""
      );
    } else if (addFormData.type === "Wifi") {
      return (
        basicValid &&
        addFormData.mqtt.trim() !== "" &&
        addFormData.username.trim() !== "" &&
        addFormData.password.trim() !== "" &&
        addFormData.topic.trim() !== ""
      );
    }

    // USB type doesn't need additional settings
    return basicValid;
  };

  // Check if form data has changed (for edit mode)
  const hasFormChanged = () => {
    if (!isEditMode) return true; // For add mode, always allow submit if valid

    return JSON.stringify(addFormData) !== JSON.stringify(originalFormData);
  };

  // Check if update button should be enabled
  const isUpdateEnabled = () => {
    return isFormValid() && hasFormChanged();
  };

  // Handle add form submit
  const handleAddSubmit = async () => {
    if (isStatusChangeMode) {
      // Handle status change
      try {
        setIsCreating(true);

        const selectedTower = signalTowers.find(
          (tower) => tower.id === selectedItem
        );
        if (!selectedTower) return;

        // Call API to toggle status
        await SignalTowerApi.toggleSignalTowerStatus(
          selectedItem!,
          statusChangeNote
        );

        const newStatus = !selectedTower.status;
        showAlert({
          message: `Đã ${newStatus ? "kích hoạt" : "tắt"} đèn thành công!`,
          severity: "success",
        });

        await fetchSignalTowers();
        handleAddClose();
      } catch (error) {
        console.error("Error changing status:", error);
        showAlert({
          message: "Có lỗi xảy ra khi thay đổi trạng thái đèn",
          severity: "error",
        });
      } finally {
        setIsCreating(false);
      }
      return;
    }

    if (!isFormValid()) {
      showAlert({
        message: "Vui lòng điền đầy đủ thông tin bắt buộc",
        severity: "warning",
      });
      return;
    }

    if (isEditMode && !hasFormChanged()) {
      showAlert({
        message: "Không có thay đổi nào để cập nhật",
        severity: "info",
      });
      return;
    }

    try {
      setIsCreating(true);

      // Map provider and type to IDs and names
      const providerMap: { [key: string]: { id: number; name: string } } = {
        Patlite: { id: 0, name: "Patlite" },
        QLight: { id: 1, name: "QLight" },
        Daco: { id: 2, name: "Daco" },
      };

      const typeMap: { [key: string]: { id: number; name: string } } = {
        ETN: { id: 0, name: "ETN" },
        USB: { id: 1, name: "USB" },
        Relay: { id: 2, name: "Relay" },
        Wifi: { id: 3, name: "Wifi" },
      };

      const selectedProvider = providerMap[addFormData.provider];
      const selectedType = typeMap[addFormData.type];

      // Prepare exData based on type
      let exData: SignalTowerExData = {
        ip: "",
        port: 0,
        username: "",
        password: "",
        topic: "",
        com: "",
        baudRate: 0,
        mqtt: "",
      };

      if (addFormData.type === "ETN") {
        exData = {
          ...exData,
          ip: addFormData.ip.trim(),
          port: parseInt(addFormData.port) || 0,
        };
      } else if (addFormData.type === "Relay") {
        exData = {
          ...exData,
          com: addFormData.com.trim(),
          baudRate: parseInt(addFormData.baudRate) || 0,
        };
      } else if (addFormData.type === "Wifi") {
        exData = {
          ...exData,
          mqtt: addFormData.mqtt.trim(),
          username: addFormData.username.trim(),
          password: addFormData.password.trim(),
          topic: addFormData.topic.trim(),
        };
      }

      // Get current status for edit mode, default to true for add mode
      const currentStatus = isEditMode
        ? signalTowers.find((tower) => tower.id === selectedItem)?.status ??
          true
        : true;

      const towerData = {
        typeId: selectedType.id,
        typeName: selectedType.name,
        providerId: selectedProvider.id,
        providerName: selectedProvider.name,
        uuid: addFormData.uuid.trim(),
        name: addFormData.name.trim(),
        status: currentStatus,
        description: addFormData.description.trim(),
        exData: exData,
      };

      if (isEditMode) {
        // Call API to update signal tower
        await SignalTowerApi.updateSignalTower(selectedItem!, towerData);
        showAlert({
          message: "Cập nhật đèn thành công!",
          severity: "success",
        });
      } else {
        // Call API to create new signal tower
        await SignalTowerApi.createSignalTower(towerData);
        showAlert({
          message: "Thêm mới đèn thành công!",
          severity: "success",
        });
      }

      // Refresh the tower list
      await fetchSignalTowers();
      handleAddClose();
    } catch (error) {
      console.error(
        isEditMode
          ? "Error updating signal tower:"
          : "Error creating signal tower:",
        error
      );
      showAlert({
        message: isEditMode
          ? "Có lỗi xảy ra khi cập nhật đèn"
          : "Có lỗi xảy ra khi tạo đèn mới",
        severity: "error",
      });
    } finally {
      setIsCreating(false);
    }
  };

  // Handle reset form
  const handleResetForm = () => {
    if (isEditMode) {
      // In edit mode, reset to original data
      setAddFormData(originalFormData);
    } else {
      // In add mode, clear all fields
      setAddFormData({
        uuid: "",
        name: "",
        provider: "",
        type: "",
        description: "",
        ip: "",
        port: "",
        com: "",
        baudRate: "",
        mqtt: "",
        username: "",
        password: "",
        topic: "",
      });
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "400px",
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Đang tải dữ liệu...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ padding: 2 }}>
      {/* Control buttons */}
      <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
        <IconButton
          onClick={handleFilterClick}
          sx={{
            backgroundColor: "#1976d2",
            color: "white",
            width: 40,
            height: 40,
            borderRadius: 2,
            boxShadow: "0 2px 8px rgba(25, 118, 210, 0.3)",
            "&:hover": {
              backgroundColor: "#1565c0",
              transform: "translateY(-1px)",
              boxShadow: "0 4px 12px rgba(25, 118, 210, 0.4)",
            },
          }}
        >
          <FilterIcon />
        </IconButton>
        <IconButton
          onClick={handleAddClick}
          sx={{
            backgroundColor: "#1976d2",
            color: "white",
            width: 40,
            height: 40,
            borderRadius: 2,
            boxShadow: "0 2px 8px rgba(25, 118, 210, 0.3)",
            "&:hover": {
              backgroundColor: "#1565c0",
              transform: "translateY(-1px)",
              boxShadow: "0 4px 12px rgba(25, 118, 210, 0.4)",
            },
          }}
        >
          <AddIcon />
        </IconButton>
        <IconButton
          disabled={!selectedItem}
          onClick={handleEditClick}
          sx={{
            backgroundColor: selectedItem ? "#ff9800" : "#D9D9D9",
            color: "white",
            width: 40,
            height: 40,
            borderRadius: 2,
            boxShadow: selectedItem
              ? "0 2px 8px rgba(255, 152, 0, 0.3)"
              : "none",
            "&:hover": {
              backgroundColor: selectedItem ? "#f57c00" : "#D9D9D9",
              transform: selectedItem ? "translateY(-1px)" : "none",
              boxShadow: selectedItem
                ? "0 4px 12px rgba(255, 152, 0, 0.4)"
                : "none",
            },
            "&:disabled": {
              backgroundColor: "rgba(217, 217, 217, 0.3)",
              color: "rgba(255, 255, 255, 0.5)",
              transform: "none",
              boxShadow: "none",
            },
          }}
        >
          <EditIcon />
        </IconButton>
        <IconButton
          onClick={handleStatusChangeClick}
          disabled={!selectedItem}
          sx={{
            backgroundColor: selectedItem ? "#4CAF50" : "#D9D9D9",
            color: "white",
            width: 40,
            height: 40,
            borderRadius: 2,
            boxShadow: selectedItem
              ? "0 2px 8px rgba(76, 175, 80, 0.3)"
              : "none",
            "&:hover": {
              backgroundColor: selectedItem ? "#45a049" : "#D9D9D9",
              transform: selectedItem ? "translateY(-1px)" : "none",
              boxShadow: selectedItem
                ? "0 4px 12px rgba(76, 175, 80, 0.4)"
                : "none",
            },
            "&:disabled": {
              backgroundColor: "rgba(217, 217, 217, 0.3)",
              color: "rgba(255, 255, 255, 0.5)",
              transform: "none",
              boxShadow: "none",
            },
          }}
        >
          <StatusChangeIcon />
        </IconButton>
      </Box>

      {/* Filter Popover */}
      <Popover
        open={open}
        anchorEl={filterAnchorEl}
        onClose={handleFilterClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
        sx={{
          "& .MuiPopover-paper": {
            borderRadius: 2,
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
            minWidth: 280,
          },
        }}
      >
        <Box sx={{ padding: 2 }}>
          <Typography
            variant="subtitle1"
            sx={{
              marginBottom: 2,
              fontWeight: 600,
              color: "#333",
            }}
          >
            Bộ lọc
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {/* UUID Field */}
            <Box>
              <Typography
                variant="body2"
                sx={{ marginBottom: 0.5, fontWeight: 500 }}
              >
                UUID
              </Typography>
              <TextField
                placeholder="Nhập thông tin"
                value={filterData.uuid}
                onChange={(e) => handleFilterChange("uuid", e.target.value)}
                size="small"
                fullWidth
              />
            </Box>

            {/* Provider Field */}
            <Box>
              <Typography
                variant="body2"
                sx={{ marginBottom: 0.5, fontWeight: 500 }}
              >
                Nhà cung cấp
              </Typography>
              <FormControl size="small" fullWidth>
                <Select
                  value={filterData.provider}
                  onChange={(e) =>
                    handleFilterChange("provider", e.target.value)
                  }
                  displayEmpty
                >
                  <MenuItem value="">
                    <em>Chọn thông tin</em>
                  </MenuItem>
                  <MenuItem value="Patlite">Patlite</MenuItem>
                  <MenuItem value="QLight">QLight</MenuItem>
                  <MenuItem value="Daco">Daco</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Type Field */}
            <Box>
              <Typography
                variant="body2"
                sx={{ marginBottom: 0.5, fontWeight: 500 }}
              >
                Loại đèn
              </Typography>
              <FormControl size="small" fullWidth>
                <Select
                  value={filterData.type}
                  onChange={(e) => handleFilterChange("type", e.target.value)}
                  displayEmpty
                >
                  <MenuItem value="">
                    <em>Chọn thông tin</em>
                  </MenuItem>
                  <MenuItem value="ETN">ETN</MenuItem>
                  <MenuItem value="USB">USB</MenuItem>
                  <MenuItem value="Relay">Relay</MenuItem>
                  <MenuItem value="Wifi">Wifi</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Status Field */}
            <Box>
              <Typography
                variant="body2"
                sx={{ marginBottom: 0.5, fontWeight: 500 }}
              >
                Trạng thái
              </Typography>
              <FormControl size="small" fullWidth>
                <Select
                  value={filterData.status}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                  displayEmpty
                >
                  <MenuItem value="">
                    <em>Chọn thông tin</em>
                  </MenuItem>
                  <MenuItem value="Sử dụng">Sử dụng</MenuItem>
                  <MenuItem value="Không sử dụng">Không sử dụng</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Filter Buttons */}
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="contained"
                onClick={handleApplyFilter}
                disabled={isSearching}
                size="small"
                sx={{
                  backgroundColor: "#1976d2",
                  color: "white",
                  textTransform: "none",
                  fontWeight: 500,
                  "&:hover": {
                    backgroundColor: "#1565c0",
                  },
                }}
              >
                {isSearching ? "Đang tìm..." : "Lọc"}
              </Button>

              <Button
                variant="outlined"
                onClick={handleClearFilter}
                disabled={isSearching}
                size="small"
                sx={{
                  textTransform: "none",
                  fontWeight: 500,
                  borderColor: "#1976d2",
                  color: "#1976d2",
                  "&:hover": {
                    borderColor: "#1565c0",
                    backgroundColor: "rgba(25, 118, 210, 0.04)",
                  },
                }}
              >
                Xóa bộ lọc
              </Button>
            </Box>
          </Box>
        </Box>
      </Popover>

      {/* Data table */}
      <Paper sx={{ width: "100%", overflow: "hidden" }}>
        <TableContainer
          sx={{
            maxHeight: 720,
            overflow: "auto",
          }}
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell
                  padding="checkbox"
                  sx={{
                    fontWeight: 600,
                    backgroundColor: "#f5f5f5",
                    padding: "12px 16px",
                    fontSize: "0.875rem",
                    borderRight: "1px solid #e0e0e0",
                  }}
                >
                  Chọn
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    backgroundColor: "#f5f5f5",
                    padding: "12px 16px",
                    fontSize: "0.875rem",
                    borderRight: "1px solid #e0e0e0",
                    width: "60px",
                    minWidth: "60px",
                  }}
                >
                  STT
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    backgroundColor: "#f5f5f5",
                    padding: "12px 16px",
                    fontSize: "0.875rem",
                    borderRight: "1px solid #e0e0e0",
                    minWidth: "120px",
                  }}
                >
                  UUID
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    backgroundColor: "#f5f5f5",
                    padding: "12px 16px",
                    fontSize: "0.875rem",
                    borderRight: "1px solid #e0e0e0",
                  }}
                >
                  Tên đèn
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    backgroundColor: "#f5f5f5",
                    padding: "12px 16px",
                    fontSize: "0.875rem",
                    borderRight: "1px solid #e0e0e0",
                  }}
                >
                  Nhà cung cấp
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    backgroundColor: "#f5f5f5",
                    padding: "12px 16px",
                    fontSize: "0.875rem",
                    borderRight: "1px solid #e0e0e0",
                  }}
                >
                  Loại đèn
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    backgroundColor: "#f5f5f5",
                    padding: "12px 16px",
                    fontSize: "0.875rem",
                    borderRight: "1px solid #e0e0e0",
                  }}
                >
                  Trạng thái
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    backgroundColor: "#f5f5f5",
                    padding: "12px 16px",
                    fontSize: "0.875rem",
                  }}
                >
                  Ghi chú
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    sx={{ textAlign: "center", padding: "40px" }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Đang tải dữ liệu...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (filteredTowers?.length || 0) === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    sx={{ textAlign: "center", padding: "40px" }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Không có dữ liệu đèn
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                (filteredTowers || []).map((tower, index) => (
                  <TableRow
                    key={tower.id}
                    hover
                    onClick={() => handleDetailClick(tower.id)}
                    sx={{
                      cursor: "pointer",
                      "&:hover": {
                        backgroundColor: "rgba(25, 118, 210, 0.04)",
                      },
                    }}
                  >
                    <TableCell
                      padding="checkbox"
                      sx={{
                        borderRight: "1px solid #e0e0e0",
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        checked={selectedItem === tower.id}
                        onChange={() => handleSelectItem(tower.id)}
                        sx={{
                          "&.Mui-checked": {
                            color: "#1976d2",
                          },
                        }}
                      />
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        borderRight: "1px solid #e0e0e0",
                        textAlign: "center",
                        width: "60px",
                        minWidth: "60px",
                      }}
                    >
                      {index + 1}
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        borderRight: "1px solid #e0e0e0",
                        minWidth: "120px",
                        fontFamily: "monospace",
                      }}
                    >
                      {tower.uuid}
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      {tower.name}
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      {tower.providerName}
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      {tower.typeName}
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      <Typography
                        sx={{
                          color: tower.status ? "#4CAF50" : "#f44336",
                          fontWeight: 500,
                        }}
                      >
                        {tower.status ? "Sử dụng" : "Không sử dụng"}
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                      }}
                    >
                      {tower.description || "-"}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Total count */}
        <Box
          sx={{
            padding: "8px 16px",
            backgroundColor: "#f5f5f5",
            borderTop: "1px solid #e0e0e0",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Tổng: {filteredTowers.length}
          </Typography>
        </Box>
      </Paper>

      {/* Add New Light Dialog */}
      <Dialog
        open={showAddDialog}
        onClose={handleAddClose}
        maxWidth="sm"
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            position: "fixed",
            right: 0,
            top: 0,
            height: "100vh",
            width: "600px",
            margin: 0,
            borderRadius: 0,
            maxHeight: "100vh",
          },
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: "#BCD7FF",
            color: "#36347D",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 24px",
            fontWeight: 700,
            fontSize: "20px",
          }}
        >
          {isDetailMode
            ? "Thông tin chi tiết đèn"
            : isStatusChangeMode
            ? "Xác nhận thay đổi trạng thái đèn"
            : isEditMode
            ? "Sửa đèn"
            : "Thêm mới đèn"}
          <IconButton
            onClick={handleAddClose}
            sx={{
              color: "#000000",
              padding: 0,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ padding: "24px" }}>
          {isDetailMode ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {/* Detail Information - Read Only */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  paddingTop: "10px",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500 }}
                >
                  UUID <span style={{ color: "red" }}>*</span>
                </Typography>
                <Typography variant="body2" sx={{ color: "#333" }}>
                  {addFormData.uuid}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500 }}
                >
                  Tên đèn <span style={{ color: "red" }}>*</span>
                </Typography>
                <Typography variant="body2" sx={{ color: "#333" }}>
                  {addFormData.name}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500 }}
                >
                  Nhà cung cấp <span style={{ color: "red" }}>*</span>
                </Typography>
                <Typography variant="body2" sx={{ color: "#333" }}>
                  {addFormData.provider}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500 }}
                >
                  Loại đèn <span style={{ color: "red" }}>*</span>
                </Typography>
                <Typography variant="body2" sx={{ color: "#333" }}>
                  {addFormData.type}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500 }}
                >
                  Trạng thái <span style={{ color: "red" }}>*</span>
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: signalTowers.find(
                      (tower) => tower.id === selectedItem
                    )?.status
                      ? "#4CAF50"
                      : "#f44336",
                    fontWeight: 500,
                  }}
                >
                  {signalTowers.find((tower) => tower.id === selectedItem)
                    ?.status
                    ? "Sử dụng"
                    : "Không sử dụng"}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500, mt: 1 }}
                >
                  Ghi chú <span style={{ color: "red" }}>*</span>
                </Typography>
                <Typography variant="body2" sx={{ color: "#333" }}>
                  {addFormData.description || "Không có ghi chú"}
                </Typography>
              </Box>

              {/* Type-specific settings display */}
              {addFormData.type === "ETN" &&
                (addFormData.ip || addFormData.port) && (
                  <Box
                    sx={{
                      mt: 3,
                      p: 2,
                      backgroundColor: "#f5f5f5",
                      borderRadius: 1,
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 2, fontWeight: 600, color: "#333" }}
                    >
                      Thiết lập ETN
                    </Typography>

                    {addFormData.ip && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          mb: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ minWidth: "120px", fontWeight: 500 }}
                        >
                          IP:
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#333" }}>
                          {addFormData.ip}
                        </Typography>
                      </Box>
                    )}

                    {addFormData.port && (
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ minWidth: "120px", fontWeight: 500 }}
                        >
                          Port:
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#333" }}>
                          {addFormData.port}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                )}

              {addFormData.type === "Relay" &&
                (addFormData.com || addFormData.baudRate) && (
                  <Box
                    sx={{
                      mt: 3,
                      p: 2,
                      backgroundColor: "#f5f5f5",
                      borderRadius: 1,
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 2, fontWeight: 600, color: "#333" }}
                    >
                      Thiết lập Relay
                    </Typography>

                    {addFormData.com && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          mb: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ minWidth: "120px", fontWeight: 500 }}
                        >
                          Cổng COM:
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#333" }}>
                          {addFormData.com}
                        </Typography>
                      </Box>
                    )}

                    {addFormData.baudRate && (
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ minWidth: "120px", fontWeight: 500 }}
                        >
                          Tốc độ truyền nhận:
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#333" }}>
                          {addFormData.baudRate}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                )}

              {addFormData.type === "Wifi" &&
                (addFormData.mqtt ||
                  addFormData.username ||
                  addFormData.topic) && (
                  <Box
                    sx={{
                      mt: 3,
                      p: 2,
                      backgroundColor: "#f5f5f5",
                      borderRadius: 1,
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 2, fontWeight: 600, color: "#333" }}
                    >
                      Thiết lập Wifi
                    </Typography>

                    {addFormData.mqtt && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          mb: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ minWidth: "120px", fontWeight: 500 }}
                        >
                          MQTT:
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#333" }}>
                          {addFormData.mqtt}
                        </Typography>
                      </Box>
                    )}

                    {addFormData.username && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          mb: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ minWidth: "120px", fontWeight: 500 }}
                        >
                          Username:
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#333" }}>
                          {addFormData.username}
                        </Typography>
                      </Box>
                    )}

                    {addFormData.password && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          mb: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ minWidth: "120px", fontWeight: 500 }}
                        >
                          Password:
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#333" }}>
                          ••••••••
                        </Typography>
                      </Box>
                    )}

                    {addFormData.topic && (
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ minWidth: "120px", fontWeight: 500 }}
                        >
                          Topic:
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#333" }}>
                          {addFormData.topic}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                )}
            </Box>
          ) : isStatusChangeMode ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Status Change Confirmation */}
              <Box sx={{ textAlign: "center" }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Bạn có chắc chắn đổi trạng thái đèn{" "}
                  <span style={{ color: "#1976d2", fontWeight: "bold" }}>
                    {addFormData.type}
                  </span>{" "}
                  của{" "}
                  <span style={{ color: "#1976d2", fontWeight: "bold" }}>
                    {addFormData.provider}
                  </span>{" "}
                  sang{" "}
                  <span style={{ color: "#f44336", fontWeight: "bold" }}>
                    {signalTowers.find((tower) => tower.id === selectedItem)
                      ?.status
                      ? "Không sử dụng"
                      : "Sử dụng"}
                  </span>
                  ?
                </Typography>
              </Box>

              {/* Note Input */}
              <Box>
                <Typography
                  variant="body2"
                  sx={{ marginBottom: 1, fontWeight: 500 }}
                >
                  Nhập ghi chú
                </Typography>
                <TextField
                  placeholder="Nhập thông tin"
                  value={statusChangeNote}
                  onChange={(e) => setStatusChangeNote(e.target.value)}
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                />
              </Box>
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {/* UUID */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  paddingTop: "10px",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500 }}
                >
                  UUID <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  placeholder="Nhập thông tin"
                  value={addFormData.uuid}
                  onChange={(e) => handleAddFormChange("uuid", e.target.value)}
                  fullWidth
                  size="small"
                />
              </Box>

              {/* Tên đèn */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500 }}
                >
                  Tên đèn <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  placeholder="Nhập thông tin"
                  value={addFormData.name}
                  onChange={(e) => handleAddFormChange("name", e.target.value)}
                  fullWidth
                  size="small"
                />
              </Box>

              {/* Ghi chú */}
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500, mt: 1 }}
                >
                  Ghi chú
                </Typography>
                <TextField
                  placeholder="Nhập ghi chú"
                  value={addFormData.description}
                  onChange={(e) =>
                    handleAddFormChange("description", e.target.value)
                  }
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                />
              </Box>

              {/* Nhà cung cấp */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500 }}
                >
                  Nhà cung cấp <span style={{ color: "red" }}>*</span>
                </Typography>
                <FormControl fullWidth size="small">
                  <Select
                    value={addFormData.provider}
                    onChange={(e) =>
                      handleAddFormChange("provider", e.target.value)
                    }
                    displayEmpty
                  >
                    <MenuItem value="">
                      <em>Chọn thông tin</em>
                    </MenuItem>
                    <MenuItem value="Patlite">Patlite</MenuItem>
                    <MenuItem value="QLight">QLight</MenuItem>
                    <MenuItem value="Daco">Daco</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              {/* Loại đèn */}
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ minWidth: "120px", fontWeight: 500, mt: 1 }}
                >
                  Loại đèn <span style={{ color: "red" }}>*</span>
                </Typography>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <FormControl component="fieldset">
                    <RadioGroup
                      value={addFormData.type}
                      onChange={(e) =>
                        handleAddFormChange("type", e.target.value)
                      }
                      row
                    >
                      {["ETN", "USB", "Relay", "Wifi"].map((type) => {
                        const availableTypes = getAvailableTypes(
                          addFormData.provider
                        );
                        const isDisabled =
                          !addFormData.provider ||
                          !availableTypes.includes(type);

                        return (
                          <FormControlLabel
                            key={type}
                            value={type}
                            control={<Radio size="small" />}
                            label={type}
                            disabled={isDisabled}
                            sx={{
                              opacity: isDisabled ? 0.5 : 1,
                              "& .MuiFormControlLabel-label": {
                                color: isDisabled ? "#ccc" : "inherit",
                              },
                            }}
                          />
                        );
                      })}
                    </RadioGroup>
                  </FormControl>
                  {addFormData.provider ? (
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#666",
                        fontSize: "11px",
                        fontStyle: "italic",
                      }}
                    >
                      {addFormData.provider} hỗ trợ:{" "}
                      {getAvailableTypes(addFormData.provider).join(", ")}
                    </Typography>
                  ) : (
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#999",
                        fontSize: "11px",
                        fontStyle: "italic",
                      }}
                    >
                      Vui lòng chọn nhà cung cấp trước
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Type-specific settings */}
              {addFormData.type === "ETN" && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{ mb: 2, fontWeight: 600, color: "#333" }}
                  >
                    Thiết lập ETN
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 2,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ minWidth: "120px", fontWeight: 500 }}
                    >
                      IP <span style={{ color: "red" }}>*</span>
                    </Typography>
                    <TextField
                      placeholder="Nhập IP"
                      value={addFormData.ip}
                      onChange={(e) =>
                        handleAddFormChange("ip", e.target.value)
                      }
                      fullWidth
                      size="small"
                    />
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Typography
                      variant="body2"
                      sx={{ minWidth: "120px", fontWeight: 500 }}
                    >
                      Port <span style={{ color: "red" }}>*</span>
                    </Typography>
                    <TextField
                      placeholder="Nhập Port"
                      value={addFormData.port}
                      onChange={(e) =>
                        handleAddFormChange("port", e.target.value)
                      }
                      fullWidth
                      size="small"
                      type="number"
                    />
                  </Box>
                </Box>
              )}

              {addFormData.type === "Relay" && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{ mb: 2, fontWeight: 600, color: "#333" }}
                  >
                    Thiết lập Relay
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 2,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ minWidth: "120px", fontWeight: 500 }}
                    >
                      Cổng COM <span style={{ color: "red" }}>*</span>
                    </Typography>
                    <TextField
                      placeholder="Nhập cổng COM"
                      value={addFormData.com}
                      onChange={(e) =>
                        handleAddFormChange("com", e.target.value)
                      }
                      fullWidth
                      size="small"
                    />
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Typography
                      variant="body2"
                      sx={{ minWidth: "120px", fontWeight: 500 }}
                    >
                      Tốc độ truyền nhận <span style={{ color: "red" }}>*</span>
                    </Typography>
                    <TextField
                      placeholder="Nhập tốc độ truyền nhận"
                      value={addFormData.baudRate}
                      onChange={(e) =>
                        handleAddFormChange("baudRate", e.target.value)
                      }
                      fullWidth
                      size="small"
                      type="number"
                    />
                  </Box>
                </Box>
              )}

              {addFormData.type === "Wifi" && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{ mb: 2, fontWeight: 600, color: "#333" }}
                  >
                    Thiết lập Wifi
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 2,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ minWidth: "120px", fontWeight: 500 }}
                    >
                      MQTT <span style={{ color: "red" }}>*</span>
                    </Typography>
                    <TextField
                      placeholder="Nhập MQTT"
                      value={addFormData.mqtt}
                      onChange={(e) =>
                        handleAddFormChange("mqtt", e.target.value)
                      }
                      fullWidth
                      size="small"
                    />
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 2,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ minWidth: "120px", fontWeight: 500 }}
                    >
                      Username <span style={{ color: "red" }}>*</span>
                    </Typography>
                    <TextField
                      placeholder="Nhập Username"
                      value={addFormData.username}
                      onChange={(e) =>
                        handleAddFormChange("username", e.target.value)
                      }
                      fullWidth
                      size="small"
                    />
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 2,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ minWidth: "120px", fontWeight: 500 }}
                    >
                      Password <span style={{ color: "red" }}>*</span>
                    </Typography>
                    <TextField
                      placeholder="Nhập Password"
                      value={addFormData.password}
                      onChange={(e) =>
                        handleAddFormChange("password", e.target.value)
                      }
                      fullWidth
                      size="small"
                      type={showPassword ? "text" : "password"}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                              size="small"
                            >
                              {showPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Typography
                      variant="body2"
                      sx={{ minWidth: "120px", fontWeight: 500 }}
                    >
                      Topic <span style={{ color: "red" }}>*</span>
                    </Typography>
                    <TextField
                      placeholder="Nhập Topic"
                      value={addFormData.topic}
                      onChange={(e) =>
                        handleAddFormChange("topic", e.target.value)
                      }
                      fullWidth
                      size="small"
                    />
                  </Box>
                </Box>
              )}

              {addFormData.type === "USB" && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{ mb: 2, fontWeight: 600, color: "#333" }}
                  >
                    Thiết lập USB
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "#666", fontStyle: "italic" }}
                  >
                    Loại đèn USB không cần thiết lập bổ sung
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>

        {!isDetailMode && (
          <DialogActions
            sx={{
              padding: "16px 24px",
              justifyContent: "space-between",
            }}
          >
            <Button
              onClick={handleAddSubmit}
              disabled={
                isCreating || (!isStatusChangeMode && !isUpdateEnabled())
              }
              sx={{
                backgroundColor:
                  (isStatusChangeMode || isUpdateEnabled()) && !isCreating
                    ? "#1677FF"
                    : "#D9D9D9",
                color: "white",
                textTransform: "none",
                fontWeight: 500,
                padding: "8px 24px",
                "&:hover": {
                  backgroundColor:
                    (isStatusChangeMode || isUpdateEnabled()) && !isCreating
                      ? "#1677FF"
                      : "#D9D9D9",
                },
              }}
            >
              {isCreating
                ? isStatusChangeMode
                  ? "Đang xác nhận..."
                  : isEditMode
                  ? "Đang cập nhật..."
                  : "Đang tạo..."
                : isStatusChangeMode
                ? "Xác nhận"
                : isEditMode
                ? "Cập nhật"
                : "Thêm mới"}
            </Button>

            <Button
              onClick={isStatusChangeMode ? handleAddClose : handleResetForm}
              disabled={isCreating}
              sx={{
                backgroundColor: "#FF0000",
                color: "white",
                textTransform: "none",
                fontWeight: 500,
                padding: "8px 24px",
                "&:hover": {
                  backgroundColor: "#CC0000",
                },
              }}
            >
              {isStatusChangeMode ? "Hủy" : isEditMode ? "Tải lại" : "Làm mới"}
            </Button>
          </DialogActions>
        )}
      </Dialog>

      {/* Alert Message */}
      <AlertMessage
        open={alertOpen}
        onClose={alertOnClose}
        message={alertMessage}
        severity={alertSeverity}
        autoHideDuration={alertAutoHide}
      />
    </Box>
  );
};

export default LightScreen;
