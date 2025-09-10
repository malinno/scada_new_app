import { Box, Typography } from "@mui/material";

interface TvViewErrorProps {
  error?: Error | string | null;
  ovenId?: number;
  workshopId?: number;
}

export default function TvViewError({
  error,
  ovenId,
  workshopId,
}: TvViewErrorProps) {
  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="calc(100vh - 140px)"
      flexDirection="column"
      gap={2}
    >
      <Typography color="error" variant="h6">
        {error ? "Có lỗi xảy ra khi tải dữ liệu" : "Không tìm thấy dữ liệu lò"}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        OvenId: {ovenId}, WorkshopId: {workshopId}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Error: {error ? String(error) : "No data found"}
      </Typography>
    </Box>
  );
}
