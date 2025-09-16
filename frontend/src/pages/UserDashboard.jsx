// src/Pages/UserDashboard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { FaUserCircle } from "react-icons/fa";

const UserDashboard = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("user");
    logout();
    navigate("/login");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-gradientStart to-gradientEnd">
      <div className="w-full max-w-lg p-12 space-y-10 bg-white rounded-2xl shadow-2xl">
        <div className="flex flex-col items-center">
          <FaUserCircle className="text-6xl text-indigo-500 mb-4" />
          <h2 className="text-4xl font-extrabold text-center text-indigo-700 mb-2">
            Welcome, {user?.firstName}!
          </h2>
          <p className="text-lg text-gray-700 mb-6">
            This is your SL BIKE PARTS customer dashboard.
          </p>
        </div>
        <div className="space-y-4">
          <button
            onClick={() => navigate("/online-buy")}
            className="flex w-full justify-center rounded-full bg-gradient-to-r from-green-500 to-blue-500 px-6 py-3 text-lg font-bold text-white shadow-lg hover:scale-105 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            Continue Shopping
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full justify-center rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-lg font-bold text-white shadow-lg hover:scale-105 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
