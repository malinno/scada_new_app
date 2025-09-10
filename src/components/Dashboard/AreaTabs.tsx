import { Tabs, Tab } from "@mui/material";
import { styled } from "@mui/material/styles";
import type { Workshop } from "../../api";

const SegTabs = styled(Tabs)(() => ({
  "& .MuiTabs-indicator": { display: "none" },
}));
const SegTab = styled(Tab)(() => ({
  minHeight: 37,
  height: 37,
  margin: "0 4px",
  border: "1px solid #D9D9D9",
  borderRadius: 6,
  background: "#D9D9D9",
  fontWeight: 600,
  fontSize: 14,
  marginBottom: 2,
  "&.Mui-selected": {
    background: "#BCD7FF",
    color: "#000",
  },
}));

export default function AreaTabs({
  value,
  onChange,
  workshops,
}: {
  value: number;
  onChange: (v: number) => void;
  workshops: Workshop[];
}) {
  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    onChange(newValue);
  };

  return (
    <SegTabs value={value} onChange={(_, v) => onChange(v)} variant="fullWidth">
      {workshops.map((workshop, index) => (
        <SegTab key={workshop.id} label={workshop.name} />
      ))}
    </SegTabs>
  );
}
