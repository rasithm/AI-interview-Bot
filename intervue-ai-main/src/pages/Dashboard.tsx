import Sidebar from "@/components/Sidebar";
import DashboardContent from "@/components/DashboardContent";

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <DashboardContent />
    </div>
  );
};

export default Dashboard;