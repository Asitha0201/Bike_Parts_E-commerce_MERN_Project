import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    roleName: "Customer",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const {
      username,
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      phone,
      roleName,
    } = formData;

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:8081/api/v1/auth/register",
        {
          username,
          firstName,
          lastName,
          email,
          password,
          phone,
          roleName,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.success === true) {
        alert(response.data.message);
        navigate("/login");
      } else {
        alert(response.data.message || "Registration failed");
      }
    } catch (error) {
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert("There was an error registering the account");
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 relative">
      {/* SVG Art Background */}
      <div className="absolute inset-0 pointer-events-none -z-10">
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
          <rect x="900" y="100" width="180" height="80" rx="40" fill="#f3f4f6" opacity="0.5" />
          <rect x="300" y="600" width="120" height="60" rx="30" fill="#e0e7ff" opacity="0.3" />
        </svg>
      </div>
      <div className="relative w-full max-w-2xl p-12 space-y-10 bg-white rounded-2xl shadow-xl backdrop-blur-md border border-blue-100">
        <h2 className="text-4xl font-bold text-center text-indigo-700 drop-shadow-lg">
          Create Your SL BIKE PARTS Account
        </h2>
        <form className="space-y-8" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-indigo-700">
                First Name
              </label>
              <input
                id="firstName"
                type="text"
                required
                className="w-full px-4 py-3 mt-1 border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-indigo-700">
                Last Name
              </label>
              <input
                id="lastName"
                type="text"
                required
                className="w-full px-4 py-3 mt-1 border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-indigo-700">
                Username
              </label>
              <input
                id="username"
                type="text"
                required
                className="w-full px-4 py-3 mt-1 border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-indigo-700">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                className="w-full px-4 py-3 mt-1 border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="user@gmail.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-indigo-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                className="w-full px-4 py-3 mt-1 border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                placeholder="******************"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-indigo-700">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                className="w-full px-4 py-3 mt-1 border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                placeholder="******************"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-indigo-700">
              Phone Number
            </label>
            <input
              id="phone"
              type="text"
              className="w-full px-4 py-3 mt-1 border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>
          <div>
            <button
              type="submit"
              className="flex w-full justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-3 text-lg font-bold text-white shadow-lg hover:scale-105 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              Register Account
            </button>
          </div>
        </form>
        <hr className="border-t" />
        <p className="mt-6 text-base text-center text-gray-700">
          Already have an account?{" "}
          <span className="font-semibold text-indigo-600 hover:text-purple-600 transition-colors">
            <Link to="/login">Login!</Link>
          </span>
        </p>
      </div>
    </div>
  );
}



