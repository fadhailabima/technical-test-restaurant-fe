import { useAuth } from "../contexts/AuthContext";
import Dashboard from "../pages/Dashboard";

const DashboardRouter = () => {
  const { user } = useAuth();

  // All roles use the same Dashboard component now
  return <Dashboard />;
};

export default DashboardRouter;
