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
  InputLabel,
  Button,
  Popover,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  FilterAlt as FilterIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import { DashboardApi } from "../../api";
import type { Oven } from "../../api";
import AlertMessage from "../../components/common/AlertMessage";
import { useAlertMessage } from "../../hooks/useAlertMessage";

const FurnaceScreen: React.FC = () => {
  const [allOvens, setAllOvens] = useState<Oven[]>([]);
  const [displayedOvens, setDisplayedOvens] = useState<Oven[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedOven, setSelectedOven] = useState<number | null>(null);
  const [displayCount, setDisplayCount] = useState(20);
  const [filterAnchorEl, setFilterAnchorEl] =
    useState<HTMLButtonElement | null>(null);
  const [filterValues, setFilterValues] = useState({
    ovenCode: "",
    ovenType: "",
    area: "",
  });
  const [isSearching, setIsSearching] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [addFormData, setAddFormData] = useState({
    ovenNo: "",
    name: "",
    ovenType: "",
    area: "",
    sortID: "",
  });
  const [isCreating, setIsCreating] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingOven, setEditingOven] = useState<Oven | null>(null);
  const [originalFormData, setOriginalFormData] = useState({
    ovenNo: "",
    name: "",
    ovenType: "",
    area: "",
    sortID: "",
  });
  const {
    open: alertOpen,
    message: alertMessage,
    severity: alertSeverity,
    onClose: hideAlert,
  } = useAlertMessage();

  // Custom showAlert function
  const showAlert = (
    message: string,
    severity: "success" | "error" | "warning" | "info"
  ) => {
    // We need to create a custom event to trigger the alert
    const event = new CustomEvent("alertReceived", {
      detail: { message, severity },
    });
    window.dispatchEvent(event);
  };

  // Fetch all ovens data from API
  useEffect(() => {
    const fetchAllOvens = async () => {
      try {
        setLoading(true);
        const allOvensData = await DashboardApi.getOvens();
        setAllOvens(allOvensData);
        // Display first 20 items
        setDisplayedOvens(allOvensData.slice(0, 20));
        setDisplayCount(20);
      } catch (error) {
        console.error("Error fetching ovens:", error);
        setAllOvens([]);
        setDisplayedOvens([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAllOvens();
  }, []);

  // Load more data when scrolling
  const loadMoreData = () => {
    if (loadingMore || displayCount >= allOvens.length) return;

    setLoadingMore(true);

    // Simulate loading delay for better UX
    setTimeout(() => {
      const newDisplayCount = Math.min(displayCount + 20, allOvens.length);
      setDisplayedOvens(allOvens.slice(0, newDisplayCount));
      setDisplayCount(newDisplayCount);
      setLoadingMore(false);
    }, 500);
  };

  // Handle scroll event for lazy loading
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;

    // Load more when user scrolls to bottom (with 100px threshold)
    if (
      scrollHeight - scrollTop <= clientHeight + 100 &&
      displayCount < allOvens.length &&
      !loadingMore
    ) {
      loadMoreData();
    }
  };

  // Handle individual checkbox - only allow one selection
  const handleSelectOven = (ovenId: number) => {
    setSelectedOven((prev) => {
      // If clicking the same oven, deselect it
      if (prev === ovenId) {
        return null;
      }
      // Otherwise, select this oven (deselects any previous selection)
      return ovenId;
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
    setFilterValues((prev) => ({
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
        ovenNo?: string;
        isNewVersion?: boolean;
        sectionId?: number;
      } = {};

      // Add ovenNo if provided
      if (filterValues.ovenCode.trim()) {
        searchParams.ovenNo = filterValues.ovenCode.trim();
      }

      // Add isNewVersion if provided
      if (filterValues.ovenType) {
        searchParams.isNewVersion = filterValues.ovenType === "new";
      }

      // Add sectionId if provided (convert area to number)
      if (filterValues.area.trim()) {
        const sectionId = parseInt(filterValues.area.trim(), 10);
        if (!isNaN(sectionId)) {
          searchParams.sectionId = sectionId;
        }
      }

      // Call search API
      const searchResults = await DashboardApi.searchOvens(searchParams);

      // Update displayed ovens with search results
      setDisplayedOvens(searchResults);
      setDisplayCount(searchResults.length);
    } catch (error) {
      console.error("Error searching ovens:", error);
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
      setFilterValues({
        ovenCode: "",
        ovenType: "",
        area: "",
      });

      // Fetch all ovens again
      const allOvensData = await DashboardApi.getOvens();
      setAllOvens(allOvensData);
      setDisplayedOvens(allOvensData.slice(0, 20));
      setDisplayCount(20);
    } catch (error) {
      console.error("Error clearing filter:", error);
    } finally {
      setIsSearching(false);
      handleFilterClose();
    }
  };

  const open = Boolean(filterAnchorEl);

  // Handle add dialog
  const handleAddClick = () => {
    setIsEditMode(false);
    setEditingOven(null);
    setAddFormData({
      ovenNo: "",
      name: "",
      ovenType: "",
      area: "",
      sortID: "",
    });
    setOriginalFormData({
      ovenNo: "",
      name: "",
      ovenType: "",
      area: "",
      sortID: "",
    });
    setShowAddDialog(true);
  };

  const handleAddClose = () => {
    setShowAddDialog(false);
    setIsEditMode(false);
    setEditingOven(null);
    setAddFormData({
      ovenNo: "",
      name: "",
      ovenType: "",
      area: "",
      sortID: "",
    });
    setOriginalFormData({
      ovenNo: "",
      name: "",
      ovenType: "",
      area: "",
      sortID: "",
    });
  };

  // Handle reset form
  const handleResetForm = () => {
    if (isEditMode && editingOven) {
      // Reset to original data when editing
      setAddFormData({ ...originalFormData });
    } else {
      // Clear form when adding new
      setAddFormData({
        ovenNo: "",
        name: "",
        ovenType: "",
        area: "",
        sortID: "",
      });
    }
  };

  // Handle edit click
  const handleEditClick = () => {
    if (selectedOven) {
      const oven = allOvens.find((o) => o.id === selectedOven);
      if (oven) {
        setIsEditMode(true);
        setEditingOven(oven);
        const formData = {
          ovenNo: oven.ovenNo,
          name: oven.name,
          ovenType: oven.isNewVersion ? "new" : "old",
          area: oven.workshopId.toString(),
          sortID: oven.sortID.toString(),
        };
        setAddFormData(formData);
        setOriginalFormData(formData);
        setShowAddDialog(true);
      }
    }
  };

  // Handle add form changes
  const handleAddFormChange = (field: string, value: string) => {
    setAddFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Check if all required fields are filled
  const isFormValid = () => {
    return (
      addFormData.ovenNo.trim() !== "" &&
      addFormData.name.trim() !== "" &&
      addFormData.ovenType !== "" &&
      addFormData.area.trim() !== "" &&
      addFormData.sortID.trim() !== ""
    );
  };

  // Check if form has been modified
  const isFormModified = () => {
    if (!isEditMode) return true; // Always allow submit when adding new
    return (
      addFormData.ovenNo !== originalFormData.ovenNo ||
      addFormData.name !== originalFormData.name ||
      addFormData.ovenType !== originalFormData.ovenType ||
      addFormData.area !== originalFormData.area ||
      addFormData.sortID !== originalFormData.sortID
    );
  };

  // Handle add form submit
  const handleAddSubmit = async () => {
    if (!isFormValid()) {
      showAlert("Vui lòng điền đầy đủ thông tin bắt buộc", "warning");
      return;
    }

    if (isEditMode && !isFormModified()) {
      showAlert("Không có thay đổi nào để cập nhật", "warning");
      return;
    }

    try {
      setIsCreating(true);

      const ovenData = {
        ovenNo: addFormData.ovenNo.trim(),
        name: addFormData.name.trim(),
        isNewVersion: addFormData.ovenType === "new",
        workshopId: parseInt(addFormData.area.trim(), 10),
        sortID: parseInt(addFormData.sortID.trim(), 10),
      };

      if (isEditMode && editingOven) {
        // Update existing oven
        const updatedOven = await DashboardApi.updateOven(
          editingOven.id,
          ovenData
        );

        showAlert("Cập nhật lò nhiệt thành công!", "success");
      } else {
        // Create new oven
        const newOven = await DashboardApi.createOven(ovenData);

        showAlert("Tạo lò nhiệt mới thành công!", "success");
      }

      // Refresh the oven list
      const allOvensData = await DashboardApi.getOvens();
      setAllOvens(allOvensData);
      setDisplayedOvens(allOvensData.slice(0, 20));
      setDisplayCount(20);

      handleAddClose();
    } catch (error) {
      showAlert(
        isEditMode
          ? "Có lỗi xảy ra khi cập nhật lò nhiệt"
          : "Có lỗi xảy ra khi tạo lò nhiệt mới",
        "error"
      );
    } finally {
      setIsCreating(false);
    }
  };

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
          onClick={handleEditClick}
          disabled={!selectedOven}
          sx={{
            backgroundColor: selectedOven ? "#ff9800" : "#D9D9D9",
            color: "white",
            width: 40,
            height: 40,
            borderRadius: 2,
            boxShadow: selectedOven
              ? "0 2px 8px rgba(255, 152, 0, 0.3)"
              : "none",
            "&:hover": {
              backgroundColor: selectedOven ? "#f57c00" : "#D9D9D9",
              transform: selectedOven ? "translateY(-1px)" : "none",
              boxShadow: selectedOven
                ? "0 4px 12px rgba(255, 152, 0, 0.4)"
                : "none",
            },
          }}
        >
          <EditIcon />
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
            {/* Mã lò */}
            <Box>
              <Typography
                variant="body2"
                sx={{ marginBottom: 0.5, fontWeight: 500 }}
              >
                Mã lò
              </Typography>
              <TextField
                placeholder="Nhập thông tin"
                value={filterValues.ovenCode}
                onChange={(e) => handleFilterChange("ovenCode", e.target.value)}
                size="small"
                fullWidth
              />
            </Box>

            {/* Loại lò */}
            <Box>
              <Typography
                variant="body2"
                sx={{ marginBottom: 0.5, fontWeight: 500 }}
              >
                Loại lò
              </Typography>
              <FormControl size="small" fullWidth>
                <Select
                  value={filterValues.ovenType}
                  onChange={(e) =>
                    handleFilterChange("ovenType", e.target.value)
                  }
                  displayEmpty
                >
                  <MenuItem value="">
                    <em>Chọn thông tin</em>
                  </MenuItem>
                  <MenuItem value="new">Mới</MenuItem>
                  <MenuItem value="old">Cũ</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Nhóm (Khu vực) */}
            <Box>
              <Typography
                variant="body2"
                sx={{ marginBottom: 0.5, fontWeight: 500 }}
              >
                Nhóm (Khu vực)
              </Typography>
              <TextField
                placeholder="Nhập thông tin"
                value={filterValues.area}
                onChange={(e) => handleFilterChange("area", e.target.value)}
                size="small"
                fullWidth
              />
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
          onScroll={handleScroll}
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
                  Mã lò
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
                  Tên lò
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
                  Loại lò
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
                  Nhóm (Khu vực)
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    backgroundColor: "#f5f5f5",
                    padding: "12px 16px",
                    fontSize: "0.875rem",
                  }}
                >
                  Thứ tự hiển thị
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    sx={{ textAlign: "center", padding: "40px" }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Đang tải dữ liệu...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (displayedOvens?.length || 0) === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    sx={{ textAlign: "center", padding: "40px" }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Không có dữ liệu lò nhiệt
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                (displayedOvens || []).map((oven, index) => (
                  <TableRow key={oven.id} hover>
                    <TableCell
                      padding="checkbox"
                      sx={{
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      <Checkbox
                        checked={selectedOven === oven.id}
                        onChange={() => handleSelectOven(oven.id)}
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
                      }}
                    >
                      {oven.ovenNo}
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      {oven.name}
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      {oven.isNewVersion ? "Mới" : "Cũ"}
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      Khu vực {oven.workshopId}
                    </TableCell>
                    <TableCell
                      sx={{
                        padding: "12px 16px",
                        fontSize: "0.875rem",
                        textAlign: "right",
                      }}
                    >
                      {oven.sortID}
                    </TableCell>
                  </TableRow>
                ))
              )}
              {/* Loading more indicator */}
              {loadingMore && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    sx={{ textAlign: "center", padding: "20px" }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Đang tải thêm dữ liệu...
                    </Typography>
                  </TableCell>
                </TableRow>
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
            Tổng: {allOvens.length}
          </Typography>
        </Box>
      </Paper>

      {/* Add New Oven Dialog */}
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
          {isEditMode ? "Cập nhật lò nhiệt" : "Thêm mới lò nhiệt"}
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
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {/* Mã lò */}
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
                Mã lò <span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                placeholder="Nhập thông tin"
                value={addFormData.ovenNo}
                onChange={(e) => handleAddFormChange("ovenNo", e.target.value)}
                fullWidth
                size="small"
              />
            </Box>

            {/* Tên lò */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography
                variant="body2"
                sx={{ minWidth: "120px", fontWeight: 500 }}
              >
                Tên lò <span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                placeholder="Nhập thông tin"
                value={addFormData.name}
                onChange={(e) => handleAddFormChange("name", e.target.value)}
                fullWidth
                size="small"
              />
            </Box>

            {/* Loại lò */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography
                variant="body2"
                sx={{ minWidth: "120px", fontWeight: 500 }}
              >
                Loại lò <span style={{ color: "red" }}>*</span>
              </Typography>
              <FormControl fullWidth size="small">
                <InputLabel>Loại lò</InputLabel>
                <Select
                  value={addFormData.ovenType}
                  onChange={(e) =>
                    handleAddFormChange("ovenType", e.target.value)
                  }
                  label="Loại lò"
                >
                  <MenuItem value="">
                    <em>Chọn thông tin</em>
                  </MenuItem>
                  <MenuItem value="new">Mới</MenuItem>
                  <MenuItem value="old">Cũ</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Nhóm (Khu vực) */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography
                variant="body2"
                sx={{ minWidth: "120px", fontWeight: 500 }}
              >
                Nhóm (Khu vực) <span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                placeholder="Nhập thông tin"
                value={addFormData.area}
                onChange={(e) => handleAddFormChange("area", e.target.value)}
                fullWidth
                size="small"
              />
            </Box>

            {/* Thứ tự hiển thị */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography
                variant="body2"
                sx={{ minWidth: "120px", fontWeight: 500 }}
              >
                Thứ tự hiển thị <span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                placeholder="Nhập thông tin"
                value={addFormData.sortID}
                onChange={(e) => handleAddFormChange("sortID", e.target.value)}
                fullWidth
                size="small"
              />
            </Box>
          </Box>
        </DialogContent>

        <DialogActions
          sx={{
            padding: "16px 24px",
            justifyContent: "space-between",
          }}
        >
          <Button
            onClick={handleAddSubmit}
            disabled={
              isCreating || !isFormValid() || (isEditMode && !isFormModified())
            }
            sx={{
              backgroundColor:
                isFormValid() &&
                !isCreating &&
                (!isEditMode || isFormModified())
                  ? "#1677FF"
                  : "#D9D9D9",
              color: "white",
              textTransform: "none",
              fontWeight: 500,
              padding: "8px 24px",
              "&:hover": {
                backgroundColor:
                  isFormValid() &&
                  !isCreating &&
                  (!isEditMode || isFormModified())
                    ? "#1677FF"
                    : "#D9D9D9",
              },
            }}
          >
            {isCreating
              ? isEditMode
                ? "Đang cập nhật..."
                : "Đang tạo..."
              : isEditMode
              ? "Cập nhật"
              : "Thêm mới"}
          </Button>

          <Button
            onClick={handleResetForm}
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
            {isEditMode ? "Tải lại" : "Làm mới"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Alert Message */}
      <AlertMessage
        open={alertOpen}
        onClose={hideAlert}
        message={alertMessage}
        severity={alertSeverity}
      />
    </Box>
  );
};

export default FurnaceScreen;
