import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../../Components/Sidebar";
import Navbar from "../../Components/Navbar";
import { useDispatch } from "react-redux";
import { useAuth } from "../../hooks/useAuth";
import type { AppDispatch } from "../../store";
import { startSignalRConnection, stopSignalRConnection } from "../../Services/signalRService";

const Dashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const dispatch: AppDispatch = useDispatch();
  const { isAuthenticated } = useAuth();

   useEffect(() => {
    if (isAuthenticated) {
      console.log("User is authenticated, starting SignalR connection...");
      startSignalRConnection(dispatch);
    }
    return () => {
      console.log("Dashboard layout unmounting, stopping SignalR connection...");
      stopSignalRConnection();
    };
  }, [isAuthenticated, dispatch]);
    
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-6 transition-all duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;

