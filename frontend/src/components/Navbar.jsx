// // ...existing code...
import React from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { Link as ScrollLink, animateScroll as scroll } from "react-scroll";
import { FaUser, FaShoppingCart } from "react-icons/fa";

const Navbar = ({ cartItemsQut }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  const location = useLocation();
  const isHome = location.pathname === "/";

  const handleHomeClick = () => {
    if (isHome) {
      scroll.scrollToTop();
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg">
      <div className="container mx-auto flex items-center justify-between py-4 px-8">
        {/* Logo */}
        <div className="flex items-center space-x-3">
          <span className="text-3xl font-extrabold text-white tracking-wide drop-shadow-lg">
            SL BIKE PARTS
          </span>
        </div>
        {/* Nav Links */}
        <ul className="flex space-x-10 text-lg font-semibold text-white">
          <li>
            {isHome ? (
              <button
                onClick={handleHomeClick}
                className="transition-colors duration-200 hover:text-yellow-300 focus:outline-none"
              >
                Home
              </button>
            ) : (
              <RouterLink
                to="/"
                className="transition-colors duration-200 hover:text-yellow-300"
              >
                Home
              </RouterLink>
            )}
          </li>
          <li>
            {isHome ? (
              <ScrollLink
                to="about"
                smooth={true}
                duration={500}
                offset={-70}
                className="cursor-pointer transition-colors duration-200 hover:text-yellow-300"
              >
                About
              </ScrollLink>
            ) : (
              <RouterLink
                to="/?scroll=about"
                className="transition-colors duration-200 hover:text-yellow-300"
              >
                About
              </RouterLink>
            )}
          </li>
          <li>
            {isHome ? (
              <ScrollLink
                to="services"
                smooth={true}
                duration={500}
                offset={-70}
                className="cursor-pointer transition-colors duration-200 hover:text-yellow-300"
              >
                Services
              </ScrollLink>
            ) : (
              <RouterLink
                to="/?scroll=services"
                className="transition-colors duration-200 hover:text-yellow-300"
              >
                Services
              </RouterLink>
            )}
          </li>
          <li>
            <RouterLink
              to="/online-buy"
              className="transition-colors duration-200 hover:text-yellow-300"
            >
              Online Buy
            </RouterLink>
          </li>
        </ul>
        {/* User & Cart */}
        <div className="flex items-center space-x-8 text-white">
          {user ? (
            <>
              <span className="text-base font-medium">Hi {user?.firstName}</span>
              <RouterLink
                to="/user-dashboard"
                className="transition-transform duration-200 hover:scale-110"
              >
                <FaUser className="text-2xl" />
              </RouterLink>
            </>
          ) : (
            <RouterLink
              to="/login"
              className="transition-transform duration-200 hover:scale-110"
            >
              <FaUser className="text-2xl" />
            </RouterLink>
          )}
          <div className="relative">
            <RouterLink
              to="/cart"
              className="transition-transform duration-200 hover:scale-110"
            >
              <FaShoppingCart className="text-2xl" />
            </RouterLink>
            {cartItemsQut > 0 && (
              <div className="absolute top-0 right-0 flex items-center justify-center w-5 h-5 text-xs text-white bg-blue-700 rounded-full shadow-md transform translate-x-1/2 -translate-y-1/2">
                {cartItemsQut}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
// ...existing code...