import React from "react";
import { AppBar, Toolbar, Box, IconButton } from "@mui/material";
import DateTimeDisplay from "../common/DateTimeDisplay";
import UserInfo from "../common/UserInfo";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import logo from "../../assets/logo.png";
interface HeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ isSidebarOpen, onToggleSidebar }) => {
  return (
    <AppBar
      position="fixed"
      color="inherit"
      elevation={1}
      sx={{ zIndex: 1201, background: "#fff" }}
    >
      <Toolbar sx={{ height: 44, px: 2 }}>
        <Box sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
          <IconButton size="small" onClick={onToggleSidebar} sx={{ mr: 1 }}>
            {isSidebarOpen ? <ChevronLeftIcon /> : <MenuIcon />}
          </IconButton>

          <Box
            component="img"
            src={logo}
            alt="logo"
            sx={{ height: 54, mr: 1 }}
          />
        </Box>
        <DateTimeDisplay />
        <UserInfo />
      </Toolbar>
    </AppBar>
  );
};

export default Header;
