import React, {useState,useEffect,useRef} from 'react'
import { FaPlane } from "react-icons/fa";
import { NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, isLoggedIn } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Detect click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  // Extract initials
  const getInitials = (name = "") => {
    if (!name) return "U";
    const parts = name.split(" ");
    const first = parts[0]?.[0]?.toUpperCase() || "";
    const second = parts[1]?.[0]?.toUpperCase() || "";
    return first + second;
  };

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    toast.success("Logged out");
    navigate("/login");
  };
  return (
    <header className="w-full bg-gradient-to-b from-[#0B3A67] to-[#124D88]">
      <div className="flex items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
        {/* Logo and Title */}
        <div className="flex items-center gap-2 sm:gap-3">
          <NavLink to="/">
            <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-500">
              <FaPlane size={24} color="white" />           
            </div>
          </NavLink>
          <h1 className="font-bold text-lg sm:text-xl text-white">
            AKB Travels
          </h1>
        </div>
        {/* IF LOGGED IN */}
        {isLoggedIn ? (
        <div className="relative" ref={menuRef}>
          {/* Avatar Circle */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center font-semibold focus:outline-none"
          >
            {getInitials(user?.fullName)}
            {/* {getInitials(user.fullName, user.fullName[1][0])} */}
          </button>

          {/* Dropdown Menu */}
          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              <ul className="py-2 text-sm text-gray-700">
                <li>
                  <NavLink to='/profile'>
                  <button
                    className="w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    My Profile
                  </button>
                  </NavLink>
                </li>
                <li>
                  <NavLink to='/user-all-bookings'>
                  <button
                    className="w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    My Bookings
                  </button>
                  </NavLink>
                </li>
                <li>
                  <button
                    className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
        ) : (
          <div>
            <NavLink to="/login">
              <button className="bg-white text-blue-600 font-medium px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl shadow hover:bg-gray-100 transition text-sm sm:text-base">
                Login / Register
              </button>
            </NavLink>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar
