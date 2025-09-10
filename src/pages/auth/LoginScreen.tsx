import { useAuthStore } from "../../stores/authStore";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Checkbox,
  FormControlLabel,
  CssBaseline,
  IconButton,
} from "@mui/material";
import {
  AccountCircle,
  Lock,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { useForm } from "react-hook-form";
import CustomButton from "../../components/common/CustomButton";
import CommonInput from "../../components/common/CommonInput";
import { useMutation } from "@tanstack/react-query";
import { AuthApi, persistAuthFromResponse } from "../../api";
import type { AuthResponse } from "../../api";
import AlertMessage from "../../components/common/AlertMessage";
import type { AlertColor } from "@mui/material";
import type { AxiosError } from "axios";
import FullScreenLoader from "../../components/common/FullScreenLoader";

const DotGroup: React.FC<{ corner: "top-left" | "bottom-right" }> = ({
  corner,
}) => {
  const pos =
    corner === "top-left" ? { top: 16, left: 16 } : { bottom: 16, right: 16 };
  const sizes = corner === "top-left" ? [16, 12, 8] : [8, 12, 16];
  return (
    <Box
      sx={{
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        gap: 7,
        ...pos,
      }}
    >
      {sizes.map((size, i) => (
        <Box
          key={i}
          sx={{
            width: size,
            height: size,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #D9D8F2, #625EE3, #36347D)",
          }}
        />
      ))}
    </Box>
  );
};

interface LoginForm {
  username: string;
  password: string;
}

const LoginScreen: React.FC = () => {
  const login = useAuthStore((state) => state.login);
  const token = useAuthStore((state) => state.token);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  // Remember me
  const [remember, setRemember] = useState(true);

  // Alert state
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<AlertColor>("info");

  const { control, handleSubmit } = useForm<LoginForm>({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  // If already logged in, do not allow visiting login
  useEffect(() => {
    if (token) {
      navigate("/", { replace: true });
    }
  }, [token, navigate]);

  const loginMutation = useMutation<AuthResponse, unknown, LoginForm>({
    mutationFn: ({ username, password }: LoginForm) =>
      AuthApi.login({ accountName: username, password }),
    onSuccess: (res) => {
      persistAuthFromResponse(res, { remember });
      login(res.token, { id: res.id });
      setAlertSeverity("success");
      setAlertMessage("Đăng nhập thành công");
      setAlertOpen(true);
      // Navigate and prevent back to login
      setTimeout(() => navigate("/", { replace: true }), 600);
    },
    onError: (err) => {
      const axiosErr = err as AxiosError<any>;
      const status = axiosErr.response?.status;
      const data = axiosErr.response?.data as any;
      let message = "Đăng nhập thất bại. Vui lòng thử lại.";
      if (status === 400) {
        // Prefer backend-provided detail
        message =
          data?.detail || data?.message || "Thông tin đăng nhập không hợp lệ.";
      }
      setAlertSeverity("error");
      setAlertMessage(message);
      setAlertOpen(true);
    },
  });

  const onSubmit = (data: LoginForm) => {
    loginMutation.mutate(data);
  };

  return (
    <Box
      sx={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        bgcolor: "#E9E9F0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        p: 2,
      }}
    >
      <CssBaseline />
      <DotGroup corner="top-left" />
      <DotGroup corner="bottom-right" />

      <Paper
        elevation={3}
        sx={{
          p: 4,
          borderRadius: 2,
          textAlign: "center",
          width: "100%",
          maxWidth: 480,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontSize: "25px",
            fontWeight: 900,
            background: "linear-gradient(90deg, #36347D, #5956CE, #36347D)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          ĐĂNG NHẬP
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontSize: "15px",
            fontWeight: 400,
            color: "#000000",
            mt: 1,
          }}
        >
          Phần mềm quản lý sản xuất SEEACT - SCADA
        </Typography>

        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 2 }}>
          <CommonInput<LoginForm>
            name="username"
            control={control}
            placeholder="Tài khoản"
            startIcon={<AccountCircle />}
            rules={{ required: "Vui lòng nhập tài khoản" }}
          />

          <CommonInput<LoginForm>
            name="password"
            control={control}
            placeholder="Mật khẩu"
            type={showPassword ? "text" : "password"}
            startIcon={<Lock />}
            endIcon={
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
                size="small"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            }
            rules={{ required: "Vui lòng nhập mật khẩu" }}
          />

          {/* Checkbox */}
          <Box
            sx={{
              maxWidth: 360,
              width: "100%",
              mx: "auto",
              display: "flex",
              justifyContent: "flex-start",
              mt: 1,
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  sx={{
                    "& .MuiSvgIcon-root": {
                      color: "#D9D9D9",
                    },
                    "&.Mui-checked .MuiSvgIcon-root": {
                      color: "#1976d2",
                    },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontSize: "13px",
                    fontWeight: 400,
                    color: "#000000",
                  }}
                >
                  Ghi nhớ đăng nhập
                </Typography>
              }
            />
          </Box>

          {/* Button */}
          <Box
            sx={{
              maxWidth: 360,
              width: "100%",
              mx: "auto",
              display: "flex",
              justifyContent: "flex-end",
              mt: 2,
            }}
          >
            <CustomButton
              type="submit"
              colorType="primary"
              sx={{
                width: 106,
                height: 32,
                fontSize: "14px",
                fontWeight: 600,
                textTransform: "none",
                lineHeight: "32px",
                p: 0,
              }}
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Đang đăng nhập..." : "ĐĂNG NHẬP"}
            </CustomButton>
          </Box>
        </Box>
      </Paper>

      <AlertMessage
        open={alertOpen}
        onClose={() => setAlertOpen(false)}
        message={alertMessage}
        severity={alertSeverity}
      />

      <FullScreenLoader
        open={loginMutation.isPending}
        label="Đang đăng nhập..."
      />
    </Box>
  );
};

export default LoginScreen;
