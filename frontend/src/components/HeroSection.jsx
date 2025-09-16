import React from "react";
import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <div
      className="relative flex items-center justify-start h-screen bg-center bg-cover"
      style={{ backgroundImage: "url(/images/HeroSection.jpg)" }}
    >
      {/* Animated Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-indigo-900/40 to-transparent animate-pulse"></div>
      {/* Content */}
      <div className="relative z-10 flex flex-col items-start pb-24 pl-10 text-left text-white">
        <span className="mb-4 text-lg font-semibold tracking-widest text-indigo-300 uppercase animate-fade-in">
          #1 Bike Parts Destination
        </span>
        <h1 className="mb-6 text-5xl font-extrabold md:text-8xl animate-slide-in">
          Welcome To Our <br />
          <span className="text-indigo-400 drop-shadow-lg">
            Online Bike Parts Shop
          </span>
        </h1>
        <p className="max-w-2xl px-8 mb-8 text-xl md:text-2xl animate-fade-in">
          Discover the perfect components to enhance your ride.
          <br />
          <span className="text-indigo-300">Fast Delivery</span> |{" "}
          <span className="text-indigo-300">Genuine Parts</span> |{" "}
          <span className="text-indigo-300">Expert Support</span>
        </p>
        <p className="max-w-2xl px-8 mb-12 text-lg md:text-xl text-gray-200 animate-fade-in">
          Your ultimate destination for reliability, performance, and a flawless
          cycling experience.
        </p>
        <div>
          <Link
            to="/online-buy"
            className="px-8 py-4 text-xl font-bold text-white transition duration-300 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full shadow-lg hover:scale-105 hover:from-indigo-700 hover:to-purple-800"
          >
            Buy Now
          </Link>
        </div>
      </div>
      {/* Simple Animations */}
      <style>
        {`
          .animate-fade-in {
            animation: fadeIn 1.2s ease;
          }
          .animate-slide-in {
            animation: slideIn 1.2s cubic-bezier(.42,0,.58,1);
          }
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideIn {
            from { transform: translateY(40px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
        `}
      </style>
    </div>
  );
};

export default HeroSection;
