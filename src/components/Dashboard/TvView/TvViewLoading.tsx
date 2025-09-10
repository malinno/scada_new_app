import { Box, CircularProgress, Typography } from "@mui/material";

interface TvViewLoadingProps {
  message?: string;
}

export default function TvViewLoading({
  message = "Đang tải dữ liệu lò...",
}: TvViewLoadingProps) {
  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="calc(100vh - 140px)"
      flexDirection="column"
      gap={2}
    >
      <CircularProgress />
      <Typography>{message}</Typography>
    </Box>
  );
}
