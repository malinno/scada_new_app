import React from "react";
import { Breadcrumbs, Link as MuiLink, Typography, Box } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { menuConfig } from "../../configs/menu";
import type { MenuItem } from "../../types/Menu";

function findMenuTrail(
  nodes: MenuItem[],
  targetPath: string,
  trail: MenuItem[] = []
): MenuItem[] | null {
  for (const node of nodes) {
    const nextTrail = [...trail, node];
    if (node.path === targetPath) {
      return nextTrail;
    }
    if (node.children && node.children.length) {
      const found = findMenuTrail(node.children, targetPath, nextTrail);
      if (found) return found;
    }
  }
  return null;
}

const AppBreadcrumbs: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname || "/";

  const trail = React.useMemo(() => {
    const found = findMenuTrail(menuConfig, path);
    if (found) return found;
    // fallback: only show current path name
    return [
      {
        label: path === "/" ? "Dashboard" : path.replace(/^\//, ""),
        path,
      } as MenuItem,
    ];
  }, [path]);

  const items = React.useMemo(() => {
    const normalized: Array<{ label: string; path?: string }> = [];
    // ensure the first item is Home (Dashboard)
    normalized.push({ label: "Dashboard", path: "/" });
    // If current is root, just show Dashboard only
    if (path === "/") return normalized;
    // Otherwise push group and child if available
    // trail may contain [group, child]
    for (const node of trail) {
      // skip duplicating Dashboard if node is the dashboard child itself
      if (node.path === "/") continue;
      normalized.push({ label: node.label, path: node.path });
    }
    return normalized;
  }, [trail, path]);

  return (
    <Box sx={{ px: 2, py: 1 }}>
      <Breadcrumbs aria-label="breadcrumb">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          if (isLast || !item.path) {
            return (
              <Typography
                key={idx}
                color="text.primary"
                fontWeight={600}
                fontSize={14}
              >
                {item.label}
              </Typography>
            );
          }
          return (
            <MuiLink
              key={idx}
              color="inherit"
              underline="hover"
              sx={{ cursor: "pointer", fontSize: 14 }}
              onClick={() => navigate(item.path as string)}
            >
              {item.label}
            </MuiLink>
          );
        })}
      </Breadcrumbs>
    </Box>
  );
};

export default AppBreadcrumbs;
