import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaUser, FaLock, FaEnvelope, FaBuilding, FaUserPlus, FaSignInAlt, FaTimes, FaPhone, FaEye, FaEyeSlash, FaAddressCard } from "react-icons/fa";
import { MdFlightTakeoff } from "react-icons/md";
import { useAuth } from '../context/AuthContext';

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Phone number validation (10-15 digits)
const PHONE_REGEX = /^[\d+\-\s()]+$/;

const Login = () => {
  // Login details
  const [loginDetails, setLoginDetails] = useState({
    email: "",
    password: ""
  });
  // Signup details
  const [signupDetails, setSignupDetails] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    agencyName: "",
    address: "",
    password: "",
    confirmPassword: ""
  });
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login: authLogin, register: authRegister } = useAuth();

  const changeHandlerLogin = (e) => {
    setLoginDetails({ ...loginDetails, [e.target.name]: e.target.value });
  };

  const changeHandlerSignup = (e) => {
    setSignupDetails({ ...signupDetails, [e.target.name]: e.target.value });
  };

  // Validate login form
  const validateLogin = () => {
    if (!loginDetails.email.trim()) {
      toast.warning("Please enter your email");
      return false;
    }
    if (!EMAIL_REGEX.test(loginDetails.email)) {
      toast.error("Please enter a valid email address");
      return false;
    }
    if (!loginDetails.password) {
      toast.warning("Please enter your password");
      return false;
    }
    return true;
  };

  // Validate signup form
  const validateSignup = () => {
    if (!signupDetails.fullName.trim()) {
      toast.warning("Please enter your full name");
      return false;
    }
    if (!signupDetails.email.trim()) {
      toast.warning("Please enter your email");
      return false;
    }
    if (!EMAIL_REGEX.test(signupDetails.email)) {
      toast.error("Please enter a valid email address");
      return false;
    }
    if (!signupDetails.phoneNumber.trim()) {
      toast.warning("Please enter your phone number");
      return false;
    }
    if (!PHONE_REGEX.test(signupDetails.phoneNumber) || signupDetails.phoneNumber.replace(/\D/g, '').length < 10) {
      toast.error("Please enter a valid phone number (at least 10 digits)");
      return false;
    }
    if (!signupDetails.agencyName.trim()) {
      toast.warning("Please enter your agency name");
      return false;
    }
    if (!signupDetails.address.trim()) {
      toast.warning("Please enter your address");
      return false;
    }
    if (signupDetails.password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return false;
    }
    if (signupDetails.password !== signupDetails.confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }
    // Strength check (uppercase, lowercase, number, special char)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-={}[\]|\\:;"'<>,.?/~`]).+$/;
    if (!passwordRegex.test(signupDetails.password)) {
      toast.error("Password must include uppercase, lowercase, number, and special character");
      return false;
    }
    return true;
  };

  // Connect login button with backend
  const login = async (e) => {
    e.preventDefault();
    
    if (!validateLogin()) {
      return;
    }

    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const res = await authLogin(
        loginDetails.email.trim(),
        loginDetails.password,
        controller.signal
      );

      clearTimeout(timeoutId);

      if (res.success) {
        toast.success(res.message || "Login successful");
        // Navigate based on user role
        if (res.role === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/");
        }
      } else {
        toast.error(res.message || "Login failed");
      }
    } catch (error) {
      if (error.name === "AbortError") {
        toast.error("Request timeout. Please try again.");
      } else {
        console.error("Login error:", error);
        toast.error("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Connect register button with backend
  const register = async (e) => {
    e.preventDefault();

    if (!validateSignup()) {
      return;
    }

    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const res = await authRegister(
        signupDetails.fullName.trim(),
        signupDetails.email.trim(),
        signupDetails.phoneNumber.trim(),
        signupDetails.agencyName.trim(),
        signupDetails.address.trim(),
        signupDetails.password,
        signupDetails.confirmPassword,
        controller.signal
      );

      clearTimeout(timeoutId);

      if (res.success) {
        toast.success(res.message || "Registered successfully! Please login.");
        clearRegister();
        setIsLogin(true);
      } else {
        toast.error(res.message || "Registration failed");
      }
    } catch (error) {
      if (error.name === "AbortError") {
        toast.error("Request timeout. Please try again.");
      } else {
        console.error("Register error:", error);
        toast.error("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Clear Forms
  const clearLogin = () => setLoginDetails({ email: "", password: "" });
  const clearRegister = () =>
    setSignupDetails({
      fullName: "",
      email: "",
      phoneNumber: "",
      agencyName: "",
      address: "",
      password: "",
      confirmPassword: ""
    });
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#20b2aa] to-[#2ec4b6] p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-xl text-center">
        {/* Logo + Heading */}
        <div className="flex flex-col items-center mb-6">
          <MdFlightTakeoff className="text-blue-600 text-5xl mb-2" />
          <h2 className="text-xl font-semibold text-gray-800">
            AKB Travels — {isLogin ? "Login" : "Register"}
          </h2>
        </div>

        {/* Toggle Buttons */}
        <div className="flex mb-6 rounded-xl overflow-hidden border border-gray-200">
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 font-medium transition-all ${
              isLogin
                ? "bg-blue-500 text-white"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 font-medium transition-all ${
              !isLogin
                ? "bg-blue-500 text-white"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
            }`}
          >
            Register
          </button>
        </div>

        {/* Login Form */}
        {isLogin ? (
          <form onSubmit={login} className="flex flex-col gap-4">
            {/* Username */}
            <div className="relative">
              <FaUser className="absolute left-3 top-3 text-gray-500 text-lg" />
              <input
                type="email"
                name="email"
                value={loginDetails.email}
                onChange={changeHandlerLogin}
                placeholder="Username or Email"
                required
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <FaLock className="absolute left-3 top-3 text-gray-500 text-lg" />
              <input
                type={showLoginPassword ? "text" : "password"}
                name="password"
                value={loginDetails.password}
                onChange={changeHandlerLogin}
                placeholder="Password"
                required
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <span
                onClick={() => setShowLoginPassword(!showLoginPassword)}
                className="absolute right-3 top-3 cursor-pointer text-gray-500 hover:text-gray-700"
              >
                {showLoginPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </span>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row justify-between gap-3 mt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-medium py-2 rounded-md transition disabled:cursor-not-allowed"
              >
                <FaSignInAlt /> {loading ? "Logging in..." : "Login"}
              </button>
              <button
                type="button"
                onClick={clearLogin}
                disabled={loading}
                className="flex items-center justify-center gap-2 flex-1 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-200 text-gray-700 font-medium py-2 rounded-md border border-gray-300 transition disabled:cursor-not-allowed"
              >
                <FaTimes /> Clear
              </button>
            </div>
          </form>
        ) : (
          // Register Form
          <form onSubmit={register} className="flex flex-col gap-4">
            {/* 2-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="relative">
                <FaUser className="absolute left-3 top-3 text-gray-500 text-lg" />
                <input
                  type="text"
                  name="fullName"
                  value={signupDetails.fullName}
                  onChange={changeHandlerSignup}
                  placeholder="Full Name"
                  required
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Email */}
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-3 text-gray-500 text-lg" />
                <input
                  type="email"
                  name="email"
                  value={signupDetails.email}
                  onChange={changeHandlerSignup}
                  placeholder="Email Address"
                  required
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Phone */}
              <div className="relative">
                <FaPhone className="absolute left-3 top-3 text-gray-500 text-lg" />
                <input
                  type="tel"
                  name="phoneNumber"
                  value={signupDetails.phoneNumber}
                  onChange={changeHandlerSignup}
                  placeholder="Phone Number"
                  required
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Agency Name */}
              <div className="relative">
                <FaBuilding className="absolute left-3 top-3 text-gray-500 text-lg" />
                <input
                  type="text"
                  name="agencyName"
                  value={signupDetails.agencyName}
                  onChange={changeHandlerSignup}
                  placeholder="Agency Name"
                  required
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Address */}
              <div className="relative lg:col-span-2">
                <FaAddressCard className="absolute left-3 top-3 text-gray-500 text-lg" />
                <input
                  type="text"
                  name="address"
                  value={signupDetails.address}
                  onChange={changeHandlerSignup}
                  placeholder="Agency Address"
                  required
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <FaLock className="absolute left-3 top-3 text-gray-500 text-lg" />
                <input
                  type={showSignupPassword ? "text" : "password"}
                  name="password"
                  value={signupDetails.password}
                  onChange={changeHandlerSignup}
                  placeholder="Password"
                  required
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <span
                  onClick={() => setShowSignupPassword(!showSignupPassword)}
                  className="absolute right-3 top-3 cursor-pointer text-gray-500 hover:text-gray-700"
                >
                  {showSignupPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                </span>
              </div>

              {/* Confirm Password */}
              <div className="relative">
                <FaLock className="absolute left-3 top-3 text-gray-500 text-lg" />
                <input
                  type={showSignupPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={signupDetails.confirmPassword}
                  onChange={changeHandlerSignup}
                  placeholder="Confirm Password"
                  required
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <span
                  onClick={() => setShowSignupPassword(!showSignupPassword)}
                  className="absolute right-3 top-3 cursor-pointer text-gray-500 hover:text-gray-700"
                >
                  {showSignupPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row justify-between gap-3 mt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-medium py-2 rounded-md transition disabled:cursor-not-allowed"
              >
                <FaUserPlus /> {loading ? "Registering..." : "Register"}
              </button>
              <button
                type="button"
                onClick={clearRegister}
                disabled={loading}
                className="flex items-center justify-center gap-2 flex-1 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-200 text-gray-700 font-medium py-2 rounded-md border border-gray-300 transition disabled:cursor-not-allowed"
              >
                <FaTimes /> Clear
              </button>
            </div>
          </form>
        )}

        {/* Footer */}
        <div className="text-sm text-gray-600 mt-6">
          Developed By: <span className="font-semibold">NI GLOBAL SOFT</span>
          <div className="flex justify-center items-center gap-2 text-pink-500 mt-1">
            <FaPhone />
            <span>{import.meta.env.VITE_SUPPORT_PHONE || "+91 9982134193"}</span>
          </div>
        </div>
        <NavLink
          to="/forgot-password"
          className="mt-4 inline-block text-sm text-blue-600 hover:underline"
        >
          Forgot Password?
        </NavLink>
      </div>
    </div>
  );

};

export default Login
