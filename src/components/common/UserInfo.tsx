import React from "react";
import {
  Box,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import api from "../../libs/axiosClient";

const UserInfo: React.FC = () => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    try {
      await api.post("/Auth/logout");
    } catch {}
    // Axios interceptors will handle token clearing and redirect on 401, but we ensure here too
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {}
    window.location.href = "/login";
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center", ml: 2 }}>
      <Box
        onClick={handleOpen}
        sx={{ display: "flex", alignItems: "center", cursor: "pointer" }}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            bgcolor: "#eee",
            color: "#2d357b",
            mr: 1,
          }}
        >
          <PersonIcon fontSize="small" />
        </Avatar>
        <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#2d357b" }}>
          ADMIN
        </Typography>
      </Box>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Đăng xuất
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default UserInfo;
