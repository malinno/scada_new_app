import { useEffect, useState } from "react";
import { Typography } from "@mui/material";

export default function DateTimeNow() {
    const [dateTime, setDateTime] = useState("");

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const formatted = now.toLocaleString("vi-VN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
            });
            setDateTime(formatted);
        }, 1000); // update mỗi giây

        return () => clearInterval(interval);
    }, []);

    return <Typography sx={{ fontSize: "16px", fontWeight: "bold" }}>
        Thời gian:{" "}
        <span style={{ color: "#1677FF" }}>
            {dateTime}
        </span>
    </Typography>

}
