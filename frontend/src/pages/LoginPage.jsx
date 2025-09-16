// src/Pages/LoginPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../AuthContext";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password } = formData;
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8081/api/v1/auth/authentication",
        {
          username: email,
          password: password,
        }
      );

      if (response.data.data && response.data.data.token) {
        localStorage.setItem("jwtToken", response.data.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.data.user));

        login();

        // Check user role and redirect accordingly
        const userRole = response.data.data.user?.role?.name;

        if (userRole === "ADMIN") {
          navigate("/admin-dashboard");
        } else if (userRole === "CUSTOMER") {
          navigate("/user-dashboard");
        } else {
          // Fallback for unknown roles
          navigate("/user-dashboard");
        }
      } else {
        alert("Login failed. Please check your email and password.");
      }
    } catch (error) {
      console.error("There was an error logging in:", error);

      // Handle different error scenarios
      if (error.response) {
        // Server responded with error status
        if (error.response.status === 401) {
          alert("Invalid email or password. Please try again.");
        } else if (error.response.status === 403) {
          alert("Access denied. Please contact administrator.");
        } else {
          alert("Login failed. Please try again later.");
        }
      } else if (error.request) {
        // Request was made but no response received
        alert(
          "Unable to connect to server. Please check your internet connection."
        );
      } else {
        // Something else happened
        alert("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 relative">
      {/* Simple SVG art background */}
      <div className="absolute inset-0 pointer-events-none">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1440 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <circle cx="200" cy="200" r="120" fill="#e0e7ff" opacity="0.4" />
          <circle cx="1200" cy="600" r="100" fill="#c7d2fe" opacity="0.3" />
          <rect
            x="900"
            y="100"
            width="180"
            height="80"
            rx="40"
            fill="#f3f4f6"
            opacity="0.5"
          />
          <rect
            x="300"
            y="600"
            width="120"
            height="60"
            rx="30"
            fill="#e0e7ff"
            opacity="0.3"
          />
        </svg>
      </div>
      <div className="relative w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-xl backdrop-blur-md border border-blue-100">
        <h2 className="text-4xl font-extrabold text-center text-indigo-700 drop-shadow-lg">
          SL BIKE PARTS Login
        </h2>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label
              className="block text-sm font-medium text-indigo-700"
              htmlFor="email"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              className="w-full px-4 py-2 mt-1 border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
              placeholder="user@gmail.com"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium text-indigo-700"
              htmlFor="password"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              className="w-full px-4 py-2 mt-1 border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400"
              placeholder="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500 px-4 py-2 text-lg font-bold text-white shadow-lg hover:scale-105 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>
        </form>
        <p className="mt-8 text-sm text-center text-gray-700">
          Don't have an account?{" "}
          <span className="font-semibold text-indigo-600 hover:text-purple-600 transition-colors">
            <Link to="/sign-up-now">Sign Up Now</Link>
          </span>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;


