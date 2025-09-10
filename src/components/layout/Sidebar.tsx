import React from "react";
import {
  Drawer,
  List,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
  Box,
  ListItemButton,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import WarningIcon from "@mui/icons-material/Warning";
import SettingsIcon from "@mui/icons-material/Settings";
import ListAltIcon from "@mui/icons-material/ListAlt";
import ReportIcon from "@mui/icons-material/Assessment";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { styled } from "@mui/material/styles";
import { menuConfig } from "../../configs/menu";
import type { MenuItem } from "../../types/Menu";
import { useNavigate, useLocation } from "react-router-dom";

const drawerWidth = 220;

const LogoBox = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(2),
  fontWeight: 700,
  fontSize: 22,
  color: "#2d357b",
}));

const iconMap: Record<string, React.ReactNode> = {
  Dashboard: <DashboardIcon fontSize="small" />,
  Warning: <WarningIcon fontSize="small" />,
  Settings: <SettingsIcon fontSize="small" />,
  ListAlt: <ListAltIcon fontSize="small" />,
  Assessment: <ReportIcon fontSize="small" />,
  CalendarToday: <CalendarTodayIcon fontSize="small" />,
  CalendarMonth: <CalendarMonthIcon fontSize="small" />,
};

interface SidebarProps {
  open: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ open }) => {
  const [openGroups, setOpenGroups] = React.useState<{
    [key: string]: boolean;
  }>({});
  const navigate = useNavigate();
  const location = useLocation();

  const handleGo = (path?: string) => {
    if (!path) return;
    if (location.pathname !== path) navigate(path);
  };

  const renderItem = (item: MenuItem, level: number = 0) => (
    <Box key={item.label}>
      <ListItemButton
        sx={{ pl: 2 + level * 2 }}
        onClick={() => {
          if (item.children && item.children.length > 0) {
            setOpenGroups((prev) => ({
              ...prev,
              [item.label]: !prev[item.label],
            }));
          } else {
            handleGo(item.path);
          }
        }}
        selected={item.path === location.pathname}
      >
        {item.icon && (
          <ListItemIcon sx={{ minWidth: 32 }}>
            {iconMap[item.icon] ?? <DashboardIcon fontSize="small" />}
          </ListItemIcon>
        )}
        <ListItemText
          primary={item.label}
          primaryTypographyProps={{
            fontSize: level === 0 ? 15 : 14,
            fontWeight: level === 0 ? 700 : 400,
            color: level === 0 ? "#2d357b" : "inherit",
          }}
        />
        {item.children && item.children.length > 0 ? (
          openGroups[item.label] ? (
            <ExpandLess />
          ) : (
            <ExpandMore />
          )
        ) : null}
      </ListItemButton>
      {item.children && item.children.length > 0 && (
        <Collapse in={openGroups[item.label]} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {item.children.map((child) => renderItem(child, level + 1))}
          </List>
        </Collapse>
      )}
    </Box>
  );

  return (
    <Drawer
      variant="permanent"
      sx={(theme) => ({
        width: open ? drawerWidth : 0,
        flexShrink: 0,
        transition: theme.transitions.create("width", {
          duration: theme.transitions.duration.standard,
        }),
        overflowX: "hidden",
        [`& .MuiDrawer-paper`]: {
          width: open ? drawerWidth : 0,
          boxSizing: "border-box",
          borderRight: open ? "1px solid #eee" : "none",
          background: "#fff",
          overflowX: "hidden",
          transition: theme.transitions.create("width", {
            duration: theme.transitions.duration.standard,
          }),
        },
      })}
    >
      <LogoBox>
        <img
          src="/vite.svg"
          alt="logo"
          style={{ height: 28, marginRight: 8 }}
        />
        IRC<span style={{ color: "#2d357b", fontWeight: 900 }}>TIRE</span>
      </LogoBox>
      <Divider />
      <List disablePadding>
        {menuConfig.map((group) => (
          <Box key={group.label}>
            {renderItem(group)}
            <Divider />
          </Box>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;
