import {
    Box,
    Typography,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper
} from "@mui/material";

interface WarningData {
    id: number;
    type: string;
    description: string;
    time: string;
    status: string;
}

const warningData: WarningData[] = [
    { id: 1, type: "Temperature", description: "Overheating detected in zone 1", time: "2023-05-15 14:30", status: "Active" },
    { id: 2, type: "Pressure", description: "Pressure drop in chamber 2", time: "2023-05-15 13:45", status: "Resolved" },
    { id: 3, type: "Power", description: "Voltage fluctuation detected", time: "2023-05-15 12:15", status: "Active" },
    { id: 4, type: "Mechanical", description: "Vibration levels above threshold", time: "2023-05-15 10:30", status: "Monitoring" },
];

export default function WarningView() {
    return (
        <Box sx={{ p: 2 }}>
            <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 2 }}>
                Warning Information
            </Typography>

            <Card sx={{ borderRadius: 2, boxShadow: 3, mb: 2 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Current Status
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                        <b>Total Warnings:</b> {warningData.length}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                        <b>Active Warnings:</b> {warningData.filter(w => w.status === "Active").length}
                    </Typography>
                    <Typography variant="body1">
                        <b>Last Updated:</b> {new Date().toLocaleString()}
                    </Typography>
                </CardContent>
            </Card>

            <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3 }}>
                <Table>
                    <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                        <TableRow>
                            <TableCell><b>Type</b></TableCell>
                            <TableCell><b>Description</b></TableCell>
                            <TableCell><b>Time</b></TableCell>
                            <TableCell><b>Status</b></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {warningData.map((warning) => (
                            <TableRow
                                key={warning.id}
                                sx={{
                                    backgroundColor: warning.status === "Active" ? "#ffebee" : "inherit",
                                    "&:hover": { backgroundColor: "#f5f5f5" }
                                }}
                            >
                                <TableCell>{warning.type}</TableCell>
                                <TableCell>{warning.description}</TableCell>
                                <TableCell>{warning.time}</TableCell>
                                <TableCell>
                                    <Box
                                        sx={{
                                            display: "inline-block",
                                            px: 1,
                                            py: 0.5,
                                            borderRadius: 1,
                                            backgroundColor:
                                                warning.status === "Active" ? "#f44336" :
                                                    warning.status === "Resolved" ? "#4caf50" :
                                                        "#ff9800",
                                            color: "white",
                                            fontSize: "0.8rem",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        {warning.status}
                                    </Box>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}