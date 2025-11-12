import React, { useEffect, useState } from "react";
import {
  User, ClipboardList, GraduationCap, Book, Menu, X, Users, UserSearch,
  LayoutDashboard
} from "lucide-react";
import { Tooltip, Spin } from "antd";
import axios from "axios";

const getAuthToken = () => localStorage.getItem('token');

const LOGO_SRC = "/logo.png";
const ALL_TABS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "dashboardUsers", label: "Dashboard Users", icon: Users },
  { key: "JobseekerProfiles", label: "Jobseeker Profiles", icon: UserSearch },
  { key: "companyprofiles", label: "Company Profiles", icon: ClipboardList },
  { key: "collegesprofiles", label: "Colleges Profiles", icon: GraduationCap },
  { key: "agencyprofiles", label: "Agency Profiles", icon: Book },
];

const NavItem = ({ label, icon: Icon, active, onClick, collapsed }) => {
  return (
    <Tooltip placement="right" title={collapsed ? label : ""} mouseEnterDelay={0.25}>
      <button
        onClick={onClick}
        className={`
          flex items-center gap-3 text-sm text-semibold w-full text-left px-3 py-2 rounded-lg transition-all
          duration-300 ease-in-out
          ${active ? "text-black text-blue-800 font-medium" : "text-white hover:bg-gray-600"}
          ${collapsed ? "justify-center px-2" : ""}
        `}
        style={{ minHeight: 44 }}
        tabIndex={0}
      >
        <Icon size={20} className={active ? "text-black-800" : "text-white-500"} />
        <span
          className={`
            transition-opacity duration-300 ease-in-out 
            ${collapsed ? "opacity-0 w-0" : "opacity-100 w-auto ml-2"}
            whitespace-nowrap
          `}
        >
          {label}
        </span>
      </button>
    </Tooltip>
  );
};

export const Sidebar = ({
  selectedTab,
  setSelectedTab,
  collapsed,
  setCollapsed,
}) => {
  const userString = localStorage.getItem("user");
  let userFromStorage = null;
  try {
    userFromStorage = userString ? JSON.parse(userString) : null;
  } catch (e) {
    userFromStorage = null;
  }
  const userId = userFromStorage?.id || userFromStorage?._id;

  const [user, setUser] = useState(null);
  const [allowedTabs, setAllowedTabs] = useState(null);
  const token = getAuthToken();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setAllowedTabs(ALL_TABS.map((t) => t.key));
      setLoading(false);
      return;
    }
    setLoading(true);
    axios
      .get(`https://api.gajananskilltech.com/api/auth/single/${userId}`, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        const userData = res.data.user;
        setUser(userData);

        if (["admin", "subadmin"].includes(userData.registerAs)) {
          setAllowedTabs(
            [
              "dashboard",
              ...((userData.accessibleRegisterAs || []).map((role) => {
                if (role === "jobseeker") return "JobseekerProfiles";
                if (role === "employer") return "companyprofiles";
                if (role === "college") return "collegesprofiles";
                if (role === "agency") return "agencyprofiles";
                return null;
              })).filter(Boolean),
            ]
          );
        } else {
          setAllowedTabs(ALL_TABS.map((t) => t.key));
        }
      })
      .catch(() => setAllowedTabs(ALL_TABS.map((t) => t.key)))
      .finally(() => setLoading(false));
  }, [userId, token]);

  if (loading) {
    return (
      <nav className={`
        fixed left-0 top-16 h-[calc(99vh-4rem)] bg-white shadow-sm z-10
        flex items-center justify-center
        ${collapsed ? "w-16" : "w-50"}
        transition-all duration-300 ease-in-out
      `}>
        <Spin />
      </nav>
    );
  }

  const visibleTabs = ALL_TABS.filter((tab) => allowedTabs?.includes(tab.key));

  return (
    <nav
      className={`
        fixed left-0 top-16 my-1 h-[calc(100vh-4rem)] bg-black shadow-sm z-10
        flex flex-col
        transition-all duration-300 ease-in-out
        ${collapsed ? "w-20" : "w-64"}
      `}
      style={{
        boxShadow: "0 4px 24px rgba(20,84,220,0.06)",
        borderRight: "1px solid #f0f0f0"
      }}
    >
      {/* Logo and Collapse Toggle */}
      <div
        className={`
          flex items-center
          transition-all duration-300 ease-in-out
          ${collapsed ? "justify-center py-2" : "justify-between px-4 py-4"}
        `}
      >
        {/* Logo */}
        {!collapsed && (
          <div> </div>
        )}
        <button
          onClick={() => setCollapsed((prev) => !prev)}
          className={`
            rounded-full p-2 bg-[#1454DC] text-white hover:bg-blue-400 cursor-pointer transition
            ${collapsed ? "mx-auto" : ""}
          `}
          aria-label="Toggle sidebar"
        >
          {collapsed ? <Menu size={22} /> : <X size={22} />}
        </button>
      </div>

      {/* Nav Items */}
      <div className="flex-1 flex flex-col space-y-1 mt-2">
        {visibleTabs.map((tab) => (
          <NavItem
            key={tab.key}
            label={tab.label}
            icon={tab.icon}
            active={selectedTab === tab.key}
            onClick={() => setSelectedTab(tab.key)}
            collapsed={collapsed}
          />
        ))}
      </div>
    </nav>
  );
};
