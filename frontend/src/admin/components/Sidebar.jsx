import React from "react";
import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊", path: "/admin-dashboard/dashboard" },
    { id: "products", label: "Products", icon: "🏍️", path: "/admin-dashboard/products" },
    { id: "orders", label: "Orders", icon: "📋", path: "/admin-dashboard/orders" },
    { id: "users", label: "Users", icon: "👥", path: "/admin-dashboard/users" },
  ];

  // Determine active section based on current path
  const getActiveSection = () => {
    const currentPath = location.pathname;
    if (currentPath === "/admin-dashboard" || currentPath === "/admin-dashboard/") {
      return "dashboard";
    }
    const activeItem = menuItems.find(item => currentPath.startsWith(item.path));
    return activeItem ? activeItem.id : "dashboard";
  };

  const activeSection = getActiveSection();

  return (
    <div className="fixed top-0 left-0 z-30 w-64 h-full bg-white shadow-lg">
      <div className="p-6 border-b">
        <h1 className="text-2xl font-bold text-blue-600">SL BIKE PARTS</h1>
        <p className="text-sm text-gray-500">Admin Panel</p>
      </div>

      <nav className="mt-6">
        {menuItems.map((item) => (
          <Link
            key={item.id}
            to={item.path}
            className={`w-full text-left px-6 py-3 flex items-center space-x-3 hover:bg-blue-50 transition-colors ${
              activeSection === item.id
                ? "bg-blue-50 border-r-4 border-blue-500 text-blue-700"
                : "text-gray-700"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* User Info at Bottom */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-gray-50">
        <div className="text-center">
          <p className="text-xs text-gray-500">Logged in as</p>
          <p className="text-sm font-medium text-gray-700">
            {JSON.parse(localStorage.getItem("user") || "{}")?.firstName ||
              "Admin"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
