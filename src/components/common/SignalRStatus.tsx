import React from 'react';
import { Box, Chip, Typography, Tooltip } from '@mui/material';
import { useSignalR } from '../../hooks';

interface SignalRStatusProps {
  showDetails?: boolean;
}

export const SignalRStatus: React.FC<SignalRStatusProps> = ({ showDetails = false }) => {
  const { isConnected, isConnecting, error } = useSignalR({
    autoReconnect: true, // Bật lại auto reconnect khi CORS đã fix
  });

  const getStatusColor = () => {
    if (error) return 'error';
    if (isConnecting) return 'warning';
    if (isConnected) return 'success';
    return 'default';
  };

  const getStatusText = () => {
    if (error) return 'Lỗi kết nối';
    if (isConnecting) return 'Đang kết nối...';
    if (isConnected) return 'Đã kết nối';
    return 'Chưa kết nối';
  };

  const getStatusIcon = () => {
    if (error) return '🔴';
    if (isConnecting) return '🟡';
    if (isConnected) return '🟢';
    return '⚪';
  };

  return (
    <Box display="flex" alignItems="center" gap={1}>
      <Tooltip title={getStatusText()}>
        <Chip
          label={getStatusText()}
          color={getStatusColor()}
          size="small"
          variant="outlined"
          icon={<span>{getStatusIcon()}</span>}
        />
      </Tooltip>
      
      {showDetails && error && (
        <Typography variant="caption" color="error" sx={{ maxWidth: 200 }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default SignalRStatus;
