import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Checkbox,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import InboxIcon from "@mui/icons-material/Inbox";
import { AlertApi } from "../../api";

const AlertSettingScreen: React.FC = () => {
  const [lineAccount, setLineAccount] = useState({
    username: "",
    password: "",
    use: false,
  });

  const [zaloAccount, setZaloAccount] = useState({
    username: "",
    password: "",
    use: false,
  });

  const [emailAccount, setEmailAccount] = useState({
    username: "",
    password: "",
    use: false,
  });

  const [selectedParameter, setSelectedParameter] = useState<number | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settingsId, setSettingsId] = useState<number | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    line: false,
    zalo: false,
    email: false,
  });
  const [alertConditions, setAlertConditions] = useState<any[]>([]);
  const [conditionsLoading, setConditionsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTab, setDialogTab] = useState(0);
  const [newCondition, setNewCondition] = useState({
    parameter: "",
    condition: "",
    value: "",
    atLeast: "",
  });

  // Load alert conditions từ API
  const loadAlertConditions = async (typeId: number = 1) => {
    try {
      setConditionsLoading(true);
      const conditions = await AlertApi.getAlertConditions(typeId);
      setAlertConditions(conditions);
    } catch (err) {
      console.error("Error loading alert conditions:", err);
      setAlertConditions([]);
    } finally {
      setConditionsLoading(false);
    }
  };

  // Load alert settings từ API
  useEffect(() => {
    const loadAlertSettings = async () => {
      try {
        setLoading(true);
        setError(null);
        // Sử dụng id = 1 như mặc định, có thể thay đổi sau
        const settings = await AlertApi.getAlertSettings(1);

        // Lưu id để sử dụng cho update
        setSettingsId(settings.id);

        // Map dữ liệu từ API vào state
        setLineAccount({
          username: settings.lineAccount || "",
          password: settings.linePassword || "",
          use: settings.isSendLineMessage,
        });

        setZaloAccount({
          username: settings.zaloAccount || "",
          password: settings.zaloPassword || "",
          use: settings.isSendZaloMessage,
        });

        setEmailAccount({
          username: settings.emailAddress || "",
          password: "", // Email không có password trong API response
          use: settings.isSendEmail,
        });

        // Load alert conditions
        await loadAlertConditions(1);
      } catch (err) {
        setError("Không thể tải cài đặt cảnh báo. Vui lòng thử lại.");
        console.error("Error loading alert settings:", err);
      } finally {
        setLoading(false);
      }
    };

    loadAlertSettings();
  }, []);

  // Map dữ liệu từ API alert conditions
  const parameterList = alertConditions.map((condition) => ({
    id: condition.id,
    name: condition.property, // Map property thành thông số
    type: condition.operator, // Map operator thành kiểu
    originalData: condition, // Lưu toàn bộ dữ liệu gốc
  }));

  const handleParameterToggle = (parameterId: number) => {
    setSelectedParameter((prev) => {
      // Nếu đã chọn parameter này thì bỏ chọn, nếu chưa thì chọn
      return prev === parameterId ? null : parameterId;
    });
  };

  const togglePasswordVisibility = (field: "line" | "zalo" | "email") => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleOpenDialog = () => {
    setDialogOpen(true);
    setNewCondition({
      parameter: "",
      condition: "",
      value: "",
      atLeast: "",
    });
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setDialogTab(0);
  };

  const handleDialogTabChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setDialogTab(newValue);
  };

  // Validation function để kiểm tra có dữ liệu để cập nhật không
  const hasDataToUpdate = () => {
    return (
      lineAccount.username.trim() !== "" ||
      lineAccount.password.trim() !== "" ||
      zaloAccount.username.trim() !== "" ||
      zaloAccount.password.trim() !== "" ||
      emailAccount.username.trim() !== "" ||
      lineAccount.use ||
      zaloAccount.use ||
      emailAccount.use ||
      selectedParameter !== null
    );
  };

  const handleConfirm = async () => {
    if (!settingsId || !hasDataToUpdate()) {
      return;
    }

    try {
      setIsUpdating(true);
      setError(null);

      const updateData = {
        isSendLineMessage: lineAccount.use,
        lineAccount: lineAccount.username.trim() || null,
        linePassword: lineAccount.password.trim() || null,
        isSendZaloMessage: zaloAccount.use,
        zaloAccount: zaloAccount.username.trim() || null,
        zaloPassword: zaloAccount.password.trim() || null,
        isSendEmail: emailAccount.use,
        emailAddress: emailAccount.username.trim() || null,
        isControlDevices: false, // Có thể thêm logic cho field này sau
      };

      await AlertApi.updateAlertSettings(settingsId, updateData);

      // Có thể thêm thông báo thành công ở đây
    } catch (err) {
      setError("Không thể cập nhật cài đặt cảnh báo. Vui lòng thử lại.");
      console.error("Error updating alert settings:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReload = async () => {
    if (!settingsId) return;

    try {
      setLoading(true);
      setError(null);

      const settings = await AlertApi.getAlertSettings(settingsId);

      // Map dữ liệu từ API vào state
      setLineAccount({
        username: settings.lineAccount || "",
        password: settings.linePassword || "",
        use: settings.isSendLineMessage,
      });

      setZaloAccount({
        username: settings.zaloAccount || "",
        password: settings.zaloPassword || "",
        use: settings.isSendZaloMessage,
      });

      setEmailAccount({
        username: settings.emailAddress || "",
        password: "", // Email không có password trong API response
        use: settings.isSendEmail,
      });

      // Reload alert conditions
      await loadAlertConditions(1);

      setSelectedParameter(null);
    } catch (err) {
      setError("Không thể tải lại cài đặt cảnh báo. Vui lòng thử lại.");
      console.error("Error reloading alert settings:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "calc(100vh - 96px)",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          padding: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "calc(100vh - 96px)",
          gap: 2,
        }}
      >
        <Typography color="error" variant="h6">
          {error}
        </Typography>
        <Button
          variant="contained"
          onClick={() => window.location.reload()}
          sx={{
            backgroundColor: "#1976d2",
            color: "white",
          }}
        >
          Thử lại
        </Button>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        padding: 2,
        display: "flex",
        flexDirection: "column",
        gap: 2,
        height: "calc(100vh - 96px)",
      }}
    >
      {/* Phần nội dung chính */}
      <Box sx={{ display: "flex", gap: 2, flex: 1, minHeight: 0 }}>
        {/* Phần bên trái - Thông tin tài khoản */}
        <Paper
          sx={{ flex: 1, padding: 3, display: "flex", flexDirection: "column" }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 500,
              fontSize: "15px",
              marginBottom: 3,
              color: "#000000",
              fontFamily: "Roboto",
            }}
          >
            Thông tin tài khoản
          </Typography>

          {/* Container cho các form fields */}
          <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
            {/* Tài khoản Line */}
            <Box sx={{ mb: 3 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 500,
                  fontSize: "15px",
                  marginBottom: 2,
                  color: "#000000",
                  fontFamily: "Roboto",
                }}
              >
                Tài khoản Line
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: "120px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          color: "#000000",
                          fontFamily: "Roboto",
                          fontSize: "15px",
                        }}
                      >
                        <span style={{ color: "#FF0000" }}>*</span> Username
                      </Typography>
                    </Box>
                    <TextField
                      size="small"
                      placeholder="Nhập thông tin"
                      value={lineAccount.username}
                      onChange={(e) =>
                        setLineAccount({
                          ...lineAccount,
                          username: e.target.value,
                        })
                      }
                      sx={{
                        width: "250px",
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
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: "120px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          color: "#000000",
                          fontFamily: "Roboto",
                          fontSize: "15px",
                        }}
                      >
                        <span style={{ color: "#FF0000" }}>*</span> Password
                      </Typography>
                    </Box>
                    <TextField
                      size="small"
                      type={showPasswords.line ? "text" : "password"}
                      placeholder="Nhập thông tin"
                      value={lineAccount.password}
                      onChange={(e) =>
                        setLineAccount({
                          ...lineAccount,
                          password: e.target.value,
                        })
                      }
                      InputProps={{
                        endAdornment: (
                          <IconButton
                            size="small"
                            onClick={() => togglePasswordVisibility("line")}
                            edge="end"
                            sx={{ padding: "4px" }}
                          >
                            {showPasswords.line ? (
                              <VisibilityOffIcon sx={{ fontSize: 18 }} />
                            ) : (
                              <VisibilityIcon sx={{ fontSize: 18 }} />
                            )}
                          </IconButton>
                        ),
                      }}
                      sx={{
                        width: "250px",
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
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Checkbox
                    checked={lineAccount.use}
                    onChange={(e) =>
                      setLineAccount({ ...lineAccount, use: e.target.checked })
                    }
                    sx={{
                      "&.Mui-checked": {
                        color: "#1976d2",
                      },
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto",
                      fontSize: "15px",
                      fontWeight: 400,
                    }}
                  >
                    Sử dụng
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Tài khoản Zalo */}
            <Box sx={{ mb: 3 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 500,
                  fontSize: "15px",
                  marginBottom: 2,
                  color: "#000000",
                  fontFamily: "Roboto",
                }}
              >
                Tài khoản Zalo
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: "120px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          color: "#000000",
                          fontFamily: "Roboto",
                          fontSize: "15px",
                        }}
                      >
                        <span style={{ color: "#FF0000" }}>*</span> Username
                      </Typography>
                    </Box>
                    <TextField
                      size="small"
                      placeholder="Nhập tài khoản"
                      value={zaloAccount.username}
                      onChange={(e) =>
                        setZaloAccount({
                          ...zaloAccount,
                          username: e.target.value,
                        })
                      }
                      sx={{
                        width: "250px",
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
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: "120px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          color: "#000000",
                          fontFamily: "Roboto",
                          fontSize: "15px",
                        }}
                      >
                        <span style={{ color: "#FF0000" }}>*</span> Password
                      </Typography>
                    </Box>
                    <TextField
                      size="small"
                      type={showPasswords.zalo ? "text" : "password"}
                      placeholder="Nhập mật khẩu"
                      value={zaloAccount.password}
                      onChange={(e) =>
                        setZaloAccount({
                          ...zaloAccount,
                          password: e.target.value,
                        })
                      }
                      InputProps={{
                        endAdornment: (
                          <IconButton
                            size="small"
                            onClick={() => togglePasswordVisibility("zalo")}
                            edge="end"
                            sx={{ padding: "4px" }}
                          >
                            {showPasswords.zalo ? (
                              <VisibilityOffIcon sx={{ fontSize: 18 }} />
                            ) : (
                              <VisibilityIcon sx={{ fontSize: 18 }} />
                            )}
                          </IconButton>
                        ),
                      }}
                      sx={{
                        width: "250px",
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
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Checkbox
                    checked={zaloAccount.use}
                    onChange={(e) =>
                      setZaloAccount({ ...zaloAccount, use: e.target.checked })
                    }
                    sx={{
                      "&.Mui-checked": {
                        color: "#1976d2",
                      },
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto",
                      fontSize: "15px",
                      fontWeight: 400,
                    }}
                  >
                    Sử dụng
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Tài khoản Email */}
            <Box sx={{ mb: 3 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 500,
                  fontSize: "15px",
                  fontFamily: "Roboto",
                  marginBottom: 2,
                  color: "#000000",
                }}
              >
                Tài khoản Email
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: "120px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          color: "#000000",
                          fontFamily: "Roboto",
                          fontSize: "15px",
                        }}
                      >
                        <span style={{ color: "#FF0000" }}>*</span> Username
                      </Typography>
                    </Box>
                    <TextField
                      size="small"
                      placeholder="Nhập tài khoản"
                      value={emailAccount.username}
                      onChange={(e) =>
                        setEmailAccount({
                          ...emailAccount,
                          username: e.target.value,
                        })
                      }
                      sx={{
                        width: "250px",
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
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: "120px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          color: "#000000",
                          fontFamily: "Roboto",
                          fontSize: "15px",
                        }}
                      >
                        <span style={{ color: "#FF0000" }}>*</span> Password
                      </Typography>
                    </Box>
                    <TextField
                      size="small"
                      type={showPasswords.email ? "text" : "password"}
                      placeholder="Nhập mật khẩu"
                      value={emailAccount.password}
                      onChange={(e) =>
                        setEmailAccount({
                          ...emailAccount,
                          password: e.target.value,
                        })
                      }
                      InputProps={{
                        endAdornment: (
                          <IconButton
                            size="small"
                            onClick={() => togglePasswordVisibility("email")}
                            edge="end"
                            sx={{ padding: "4px" }}
                          >
                            {showPasswords.email ? (
                              <VisibilityOffIcon sx={{ fontSize: 18 }} />
                            ) : (
                              <VisibilityIcon sx={{ fontSize: 18 }} />
                            )}
                          </IconButton>
                        ),
                      }}
                      sx={{
                        width: "250px",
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
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Checkbox
                    checked={emailAccount.use}
                    onChange={(e) =>
                      setEmailAccount({
                        ...emailAccount,
                        use: e.target.checked,
                      })
                    }
                    sx={{
                      "&.Mui-checked": {
                        color: "#1976d2",
                      },
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto",
                      fontSize: "15px",
                      fontWeight: 400,
                    }}
                  >
                    Sử dụng
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Nút hành động */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              justifyContent: "space-between",
              marginTop: 3,
              paddingTop: 3,
              borderTop: "1px solid #e0e0e0",
            }}
          >
            <Button
              variant="contained"
              onClick={handleConfirm}
              disabled={!hasDataToUpdate() || isUpdating}
              sx={{
                backgroundColor:
                  hasDataToUpdate() && !isUpdating ? "#D9D9D9" : "#f5f5f5",
                color: hasDataToUpdate() && !isUpdating ? "#000000" : "#9e9e9e",
                "&:hover": {
                  backgroundColor:
                    hasDataToUpdate() && !isUpdating ? "#C0C0C0" : "#f5f5f5",
                },
                "&:disabled": {
                  backgroundColor: "#f5f5f5",
                  color: "#9e9e9e",
                },
              }}
            >
              {isUpdating ? "Đang cập nhật..." : "Cập nhật"}
            </Button>
            <Button
              variant="contained"
              onClick={handleReload}
              sx={{
                backgroundColor: "#f44336",
                color: "white",
                "&:hover": {
                  backgroundColor: "#d32f2f",
                },
              }}
            >
              Tải lại
            </Button>
          </Box>
        </Paper>

        {/* Phần bên phải - Điều kiện cảnh báo */}
        <Paper
          sx={{ flex: 1, padding: 3, display: "flex", flexDirection: "column" }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 2,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                fontSize: "15px",
                fontFamily: "Roboto",
                color: "#000000",
              }}
            >
              Điều kiện cảnh báo
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <IconButton
                onClick={handleOpenDialog}
                sx={{
                  backgroundColor: "#4caf50",
                  color: "white",
                  width: 32,
                  height: 32,
                  "&:hover": {
                    backgroundColor: "#45a049",
                  },
                }}
              >
                <AddIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton
                sx={{
                  backgroundColor: "#ff9800",
                  color: "white",
                  width: 32,
                  height: 32,
                  "&:hover": {
                    backgroundColor: "#f57c00",
                  },
                }}
              >
                <EditIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton
                sx={{
                  backgroundColor: "#f44336",
                  color: "white",
                  width: 32,
                  height: 32,
                  "&:hover": {
                    backgroundColor: "#d32f2f",
                  },
                }}
              >
                <CloseIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          </Box>

          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
            }}
          >
            <TableContainer
              sx={{
                flex: 1,
                border: "1px solid #d0d0d0",
                borderRadius: "4px",
                overflow: "hidden",
              }}
            >
              {conditionsLoading ? (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "200px",
                  }}
                >
                  <CircularProgress />
                </Box>
              ) : (
                <Table
                  sx={{
                    borderCollapse: "separate",
                    borderSpacing: 0,
                    "& .MuiTableCell-root": {
                      borderRight: "1px solid #e0e0e0",
                      "&:last-child": {
                        borderRight: "none",
                      },
                    },
                  }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#f5f5f5",
                          padding: "8px 12px",
                          fontSize: "0.875rem",
                          width: 60,
                          borderBottom: "2px solid #d0d0d0",
                          borderRight: "1px solid #e0e0e0",
                          textAlign: "center",
                        }}
                      >
                        Chọn
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#f5f5f5",
                          padding: "8px 12px",
                          fontSize: "0.875rem",
                          width: 80,
                          borderBottom: "2px solid #d0d0d0",
                          borderRight: "1px solid #e0e0e0",
                          textAlign: "center",
                        }}
                      >
                        STT
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#f5f5f5",
                          padding: "8px 12px",
                          fontSize: "0.875rem",
                          borderBottom: "2px solid #d0d0d0",
                          borderRight: "1px solid #e0e0e0",
                          textAlign: "left",
                        }}
                      >
                        Thông số
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#f5f5f5",
                          padding: "8px 12px",
                          fontSize: "0.875rem",
                          width: 100,
                          borderBottom: "2px solid #d0d0d0",
                          textAlign: "center",
                        }}
                      >
                        Kiểu
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {parameterList.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          sx={{
                            padding: "40px 12px",
                            textAlign: "center",
                            borderBottom: "1px solid #e0e0e0",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <InboxIcon
                              sx={{
                                fontSize: 48,
                                color: "#bdbdbd",
                              }}
                            />
                            <Typography
                              variant="body1"
                              sx={{
                                color: "#757575",
                                fontSize: "0.875rem",
                                fontWeight: 500,
                              }}
                            >
                              Không có dữ liệu
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : (
                      parameterList.map((parameter, index) => (
                        <TableRow
                          key={parameter.id}
                          sx={{
                            height: "40px",
                            "&:hover": {
                              backgroundColor: "#f8f9fa",
                            },
                            "&:nth-of-type(even)": {
                              backgroundColor: "#fafafa",
                            },
                            "&:nth-of-type(even):hover": {
                              backgroundColor: "#f0f0f0",
                            },
                          }}
                        >
                          <TableCell
                            sx={{
                              padding: "8px 12px",
                              fontSize: "0.875rem",
                              borderBottom: "1px solid #e0e0e0",
                              borderRight: "1px solid #e0e0e0",
                              textAlign: "center",
                            }}
                          >
                            <Checkbox
                              checked={selectedParameter === parameter.id}
                              onChange={() =>
                                handleParameterToggle(parameter.id)
                              }
                              sx={{
                                "&.Mui-checked": {
                                  color: "#1976d2",
                                },
                              }}
                            />
                          </TableCell>
                          <TableCell
                            sx={{
                              padding: "8px 12px",
                              fontSize: "0.875rem",
                              borderBottom: "1px solid #e0e0e0",
                              borderRight: "1px solid #e0e0e0",
                              textAlign: "center",
                              fontWeight: 500,
                            }}
                          >
                            {index + 1}
                          </TableCell>
                          <TableCell
                            sx={{
                              padding: "8px 12px",
                              fontSize: "0.875rem",
                              borderBottom: "1px solid #e0e0e0",
                              borderRight: "1px solid #e0e0e0",
                              textAlign: "left",
                            }}
                          >
                            {parameter.name}
                          </TableCell>
                          <TableCell
                            sx={{
                              padding: "8px 12px",
                              fontSize: "0.875rem",
                              borderBottom: "1px solid #e0e0e0",
                              textAlign: "center",
                              fontWeight: 500,
                            }}
                          >
                            {parameter.type}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </TableContainer>

            {!conditionsLoading && (
              <Box
                sx={{
                  padding: "12px 16px",
                  borderTop: "2px solid #d0d0d0",
                  backgroundColor: "#f8f9fa",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottomLeftRadius: "4px",
                  borderBottomRightRadius: "4px",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 500,
                    fontSize: "0.875rem",
                    color: "#666666",
                  }}
                >
                  {parameterList.length > 0
                    ? `Hiển thị ${parameterList.length} điều kiện`
                    : "Không có điều kiện nào"}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    color: "#1976d2",
                  }}
                >
                  Tổng: {parameterList.length}
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      </Box>

      {/* Dialog tạo điều kiện mới */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            position: "fixed",
            right: 0,
            top: 0,
            height: "100vh",
            width: "500px",
            margin: 0,
            borderRadius: 0,
          },
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: "#1976d2",
            color: "white",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 24px",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Điều kiện cảnh báo
          </Typography>
          <IconButton onClick={handleCloseDialog} sx={{ color: "white" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ padding: 0 }}>
          {/* Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={dialogTab}
              onChange={handleDialogTabChange}
              sx={{
                "& .MuiTab-root": {
                  textTransform: "none",
                  fontWeight: 500,
                },
              }}
            >
              <Tab label="Điều kiện" />
              <Tab label="Cảnh báo" />
            </Tabs>
          </Box>

          {/* Tab Content */}
          <Box sx={{ padding: "24px" }}>
            {dialogTab === 0 && (
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 600,
                    marginBottom: 2,
                    color: "#000000",
                  }}
                >
                  <span style={{ color: "#FF0000" }}>*</span> Điều kiện
                </Typography>

                {/* Nhóm 1 */}
                <Box sx={{ marginBottom: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      marginBottom: 2,
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      Nhóm 1
                    </Typography>
                    <IconButton size="small" sx={{ color: "#1976d2" }}>
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      marginBottom: 2,
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      Điều kiện: 1
                    </Typography>
                    <IconButton size="small" sx={{ color: "#1976d2" }}>
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>

                  {/* Table form */}
                  <TableContainer
                    sx={{ border: "1px solid #e0e0e0", borderRadius: 1 }}
                  >
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell
                            sx={{ fontWeight: 600, backgroundColor: "#f5f5f5" }}
                          >
                            Thông số
                          </TableCell>
                          <TableCell
                            sx={{ fontWeight: 600, backgroundColor: "#f5f5f5" }}
                          >
                            Điều kiện
                          </TableCell>
                          <TableCell
                            sx={{ fontWeight: 600, backgroundColor: "#f5f5f5" }}
                          >
                            Giá trị
                          </TableCell>
                          <TableCell
                            sx={{ fontWeight: 600, backgroundColor: "#f5f5f5" }}
                          >
                            Ít nhất (s)
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>
                            <FormControl fullWidth size="small">
                              <InputLabel>Chọn</InputLabel>
                              <Select
                                value={newCondition.parameter}
                                onChange={(e) =>
                                  setNewCondition({
                                    ...newCondition,
                                    parameter: e.target.value,
                                  })
                                }
                                label="Chọn"
                              >
                                <MenuItem value="nhiệt độ nội áp trái">
                                  Nhiệt độ nội áp trái
                                </MenuItem>
                                <MenuItem value="nhiệt độ khuôn trái">
                                  Nhiệt độ khuôn trái
                                </MenuItem>
                                <MenuItem value="áp suất 1 trái">
                                  Áp suất 1 trái
                                </MenuItem>
                              </Select>
                            </FormControl>
                          </TableCell>
                          <TableCell>
                            <FormControl fullWidth size="small">
                              <InputLabel>Chọn</InputLabel>
                              <Select
                                value={newCondition.condition}
                                onChange={(e) =>
                                  setNewCondition({
                                    ...newCondition,
                                    condition: e.target.value,
                                  })
                                }
                                label="Chọn"
                              >
                                <MenuItem value=">">Lớn hơn</MenuItem>
                                <MenuItem value="<">Nhỏ hơn</MenuItem>
                                <MenuItem value="=">Bằng</MenuItem>
                                <MenuItem value=">=">
                                  Lớn hơn hoặc bằng
                                </MenuItem>
                                <MenuItem value="<=">
                                  Nhỏ hơn hoặc bằng
                                </MenuItem>
                              </Select>
                            </FormControl>
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              placeholder="Nhập"
                              value={newCondition.value}
                              onChange={(e) =>
                                setNewCondition({
                                  ...newCondition,
                                  value: e.target.value,
                                })
                              }
                              fullWidth
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              placeholder="Nhập"
                              value={newCondition.atLeast}
                              onChange={(e) =>
                                setNewCondition({
                                  ...newCondition,
                                  atLeast: e.target.value,
                                })
                              }
                              fullWidth
                            />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Box>
            )}

            {dialogTab === 1 && (
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 600,
                    marginBottom: 2,
                    color: "#000000",
                  }}
                >
                  Cảnh báo
                </Typography>

                {/* Tabs cho cảnh báo */}
                <Box
                  sx={{
                    borderBottom: 1,
                    borderColor: "divider",
                    marginBottom: 3,
                  }}
                >
                  <Tabs value={0} sx={{ minHeight: "auto" }}>
                    <Tab
                      label="Nhật ký"
                      sx={{ textTransform: "none", minHeight: "auto" }}
                    />
                    <Tab
                      label="Tin nhắn"
                      sx={{ textTransform: "none", minHeight: "auto" }}
                    />
                    <Tab
                      label="Email"
                      sx={{ textTransform: "none", minHeight: "auto" }}
                    />
                    <Tab
                      label="Đèn"
                      sx={{ textTransform: "none", minHeight: "auto" }}
                    />
                  </Tabs>
                </Box>

                <Box sx={{ marginBottom: 2 }}>
                  <Typography
                    variant="body2"
                    sx={{ marginBottom: 1, fontWeight: 500 }}
                  >
                    Log:
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Nhập thông tin"
                    multiline
                    rows={3}
                  />
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Checkbox />
                  <Typography variant="body2">Đánh dấu "Invalid"</Typography>
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>

        <DialogActions
          sx={{
            padding: "16px 24px",
            borderTop: "1px solid #e0e0e0",
            justifyContent: "space-between",
          }}
        >
          <Button
            variant="contained"
            onClick={handleCloseDialog}
            sx={{
              backgroundColor: "#D9D9D9",
              color: "#000000",
              "&:hover": {
                backgroundColor: "#C0C0C0",
              },
            }}
          >
            Xác nhận
          </Button>
          <Button
            variant="contained"
            onClick={handleCloseDialog}
            sx={{
              backgroundColor: "#f44336",
              color: "white",
              "&:hover": {
                backgroundColor: "#d32f2f",
              },
            }}
          >
            Tải lại
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AlertSettingScreen;
