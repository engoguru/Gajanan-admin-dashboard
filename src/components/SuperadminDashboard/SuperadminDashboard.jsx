import React, { useState, useEffect } from "react";
import { Sidebar } from "../sidebar/Sidebar";
import JobseekerProfiles from "./tabs/JobseekerProfiles";
import EmployerProfile from "./tabs/EmployerProfile";
import CollegesProfile from "./tabs/CollegesProfile";
import AgencyProfile from "./tabs/AgencyProfile";
import Dashboard from "./tabs/Dashboard";
import DashboardUsers from "./tabs/DashboardUsers";

const SIDEBAR_WIDTH = 256; // w-64 = 256px
const SIDEBAR_COLLAPSED = 80; // w-20 = 80px

const AdminDashboard = () => {
  const [selectedTab, setSelectedTab] = useState(() => {
    return localStorage.getItem("selectedTab") || "dashboard";
  });
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    localStorage.setItem("selectedTab", selectedTab);
  }, [selectedTab]);

  const tabComponents = {
    dashboard: <Dashboard />,
    dashboardUsers: <DashboardUsers />,
    JobseekerProfiles: <JobseekerProfiles />,
    companyprofiles: <EmployerProfile />,
    collegesprofiles: <CollegesProfile />,
    agencyprofiles: <AgencyProfile />,
  };

  return (
    <div className="min-h-screen bg-gray-100 relative">
      <Sidebar
        selectedTab={selectedTab}
        setSelectedTab={setSelectedTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />
      <main
        className={`
          transition-all duration-300
          min-h-screen h-screen
          bg-gray-100
          p-4 flex-1
        `}
        style={{
          marginLeft: collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_WIDTH,
          maxHeight: "100vh",
          maxWidth: "100vw",
        }}
      >
        {tabComponents[selectedTab] || (
          <div className="p-4">Unknown selected tab</div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
