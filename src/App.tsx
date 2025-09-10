import { useRoutes } from "react-router-dom";
import { routes } from "./configs/routes";

const App:React.FC = () => {
  const routing = useRoutes(routes);
  return <>{routing}</>;
}

export default App
