import * as React from "react";
import { Box } from "@mui/material";
import AreaTabs from "../../components/Dashboard/AreaTabs";
import ViewModeToggle from "../../components/Dashboard/ViewModeToggle";
import AreaContent from "../../components/Dashboard/AreaContent";
import { useQuery } from "@tanstack/react-query";
import { WorkshopApi } from "../../api";

const rows = [
  { id: 1, name: "Item A", quantity: 10 },
  { id: 2, name: "Item B", quantity: 5 },
  { id: 3, name: "Item C", quantity: 8 },
];

const DashboardScreen: React.FC = () => {
  const [tab, setTab] = React.useState(0);
  const [view, setView] = React.useState<"table" | "grid">("table");

  const { data: workshops, isLoading: isLoadingWorkshops } = useQuery({
    queryKey: ["workshops"],
    queryFn: WorkshopApi.getWorkshops,
  });

  // Debug: Monitor tab changes
  React.useEffect(() => {}, [tab, workshops]);

  const handleTabChange = (newTab: number) => {
    setTab(newTab);
  };

  if (isLoadingWorkshops) {
    return <Box>Loading workshops...</Box>;
  }

  // Get the selected workshop ID based on the current tab
  const selectedWorkshopId =
    workshops && workshops[tab] ? workshops[tab].id : undefined;

  return (
    <Box>
      {/* Tabs */}
      <AreaTabs
        value={tab}
        onChange={handleTabChange}
        workshops={workshops || []}
      />

      {/* Toggle View */}
      <ViewModeToggle view={view} setView={setView} />

      {/* Nội dung */}
      <AreaContent view={view} rows={rows} workshopId={selectedWorkshopId} />
    </Box>
  );
};

export default DashboardScreen;
