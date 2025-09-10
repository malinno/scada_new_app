# Hooks Documentation

## Overview

This directory contains custom React hooks for the SCADA application, providing reusable logic for data fetching, SignalR connections, and state management.

## Available Hooks

### `useSignalR`

Base SignalR connection hook that provides connection management, message handling, and reconnection logic.

**Features:**

- Automatic reconnection with configurable intervals
- Message registration/unregistration
- Connection state management
- Error handling

### `useDashboardSignalR`

Specialized hook for dashboard data that extends `useSignalR` with dashboard-specific functionality.

**Features:**

- Handles `MSG_MACHINE_DATA` messages
- Data rounding for consistent display
- Workshop-specific data filtering
- Real-time dashboard updates

### `useSignalREvents`

Hook for managing SignalR event listeners and message handling.

### `useAlertMessage`

Hook for managing alert messages and notifications.

### `useOvenData`

Hook for fetching oven data from the dashboard API.

**Features:**

- Fetches dashboard overview data
- Filters data by specific oven ID
- Provides loading and error states
- Uses React Query for caching

### `useTvViewData` (NEW)

Hook specifically designed for TvView component that combines API data with real-time SignalR updates.

**Features:**

- Fetches trend data from API using `DashboardApi.getOvenTrend`
- Integrates real-time data from SignalR
- Provides both historical and live data
- Handles data transformation (Pa to MPa conversion)
- Optimized updates with change detection
- Connection status monitoring

**Usage:**

```typescript
const {
  trendData, // Historical data from API
  isLoading, // API loading state
  error, // API error
  realTimeData, // Live data from SignalR
  isConnected, // SignalR connection status
  isConnecting, // SignalR connecting state
  signalRError, // SignalR error
  refetch, // Function to refetch API data
} = useTvViewData({
  workshopId: 1,
  ovenId: 123,
  rangeMinutes: 15,
});
```

**Data Structure:**

```typescript
// trendData structure
{
  left: ChartDataPoint[],   // Left side historical data
  right: ChartDataPoint[],  // Right side historical data
}

// realTimeData structure
{
  left: OvenDataPoint | null,   // Left side live data
  right: OvenDataPoint | null,  // Right side live data
}

// ChartDataPoint interface
{
  time: string;      // Time in HH:mm format
  noiAp: number;     // Internal temperature (°C)
  khuon: number;     // Mold temperature (°C)
  apSuat1: number;   // Pressure 1 (MPa)
  apSuat2: number;   // Pressure 2 (MPa)
}

// OvenDataPoint interface
{
  intTemp: number;   // Internal temperature (°C)
  platTemp: number; // Mold temperature (°C)
  pressure1: number; // Pressure 1 (Pa)
  pressure2: number; // Pressure 2 (Pa)
}
```

## Integration with Components

### TvView Component

The `TvView` component now uses `useTvViewData` to:

- Display historical trend data from API
- Show real-time updates from SignalR
- Provide connection status indicators
- Handle data transformation and formatting
- Optimize performance with change detection

### OvenChart Component

The `OvenChart` component uses similar patterns but with its own implementation for:

- Chart-specific data processing
- Real-time chart updates
- Sliding window for live data
- Multiple data series management

## Best Practices

1. **Error Handling**: Always check for errors and provide fallback UI
2. **Loading States**: Show appropriate loading indicators
3. **Connection Status**: Display SignalR connection status to users
4. **Data Validation**: Validate incoming data before processing
5. **Performance**: Use change detection to avoid unnecessary updates
6. **Debugging**: Include console logs for development debugging

## Troubleshooting

### SignalR Connection Issues

- Check network connectivity
- Verify SignalR hub URL configuration
- Monitor connection status indicators
- Check browser console for errors

### API Data Issues

- Verify API endpoints are accessible
- Check authentication and authorization
- Monitor network requests in browser dev tools
- Validate data format and structure

### Real-time Updates Not Working

- Ensure SignalR is properly connected
- Check message registration
- Verify data transformation logic
- Monitor change detection thresholds
