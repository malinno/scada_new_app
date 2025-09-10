import GridViewCardsConnected from "./GridViewCardsConnected";
import TableView from "./TableView";

export default function AreaContent({
  view,
  workshopId,
}: {
  view: "table" | "grid";
  rows?: any[];
  workshopId?: number;
}) {
  if (view === "table") {
    return <TableView workshopId={workshopId} />;
  }

  if (view === "grid") {
    return <GridViewCardsConnected workshopId={workshopId} />;
  }

  return null;
}
