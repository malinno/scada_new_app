import { Box, IconButton, Tooltip } from "@mui/material";
import { styled } from "@mui/material/styles";
import { GridView, TableChart } from "@mui/icons-material";

const OutlinedIconButton = styled(IconButton, {
    shouldForwardProp: (prop) => prop !== "active",
})<{ active?: boolean }>(({ theme, active }) => ({
    width: 32,
    height: 32,
    borderRadius: 6,
    border: `1px solid ${active ? theme.palette.primary.main : theme.palette.divider
        }`,
    ...(active
        ? {
            background: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
        }
        : {
            background: theme.palette.background.paper,
            color: theme.palette.text.secondary,
        }),
}));

export default function ViewModeToggle({
    view,
    setView,
}: {
    view: "table" | "grid";
    setView: (v: "table" | "grid") => void;
}) {
    return (
        <Box display="flex" justifyContent="flex-end" mt={1} gap={1} sx={{ mx: 1, mt: 0 }}>
            <Tooltip title="Chế độ bảng">
                <OutlinedIconButton
                    active={view === "table"}
                    onClick={() => setView("table")}
                    size="small"
                >
                    <TableChart fontSize="small" />
                </OutlinedIconButton>
            </Tooltip>
            <Tooltip title="Chế độ lưới">
                <OutlinedIconButton
                    active={view === "grid"}
                    onClick={() => setView("grid")}
                    size="small"
                >
                    <GridView fontSize="small" />
                </OutlinedIconButton>
            </Tooltip>
        </Box>
    );
}
