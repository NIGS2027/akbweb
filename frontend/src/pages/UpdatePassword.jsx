import { useState, useEffect } from "react";
import { useParams, useNavigate, NavLink } from "react-router-dom";
import { toast } from "react-toastify";
import { FaLock, FaEye, FaEyeSlash } from "react-icons/fa";

// Password strength validation
const validatePasswordStrength = (password) => {
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*()_+\-={}[\]|\\:;"'<>,.?/~`]/.test(password),
  };

  const isStrong = Object.values(requirements).every((req) => req);
  return { isStrong, requirements };
};

const UpdatePassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [resetPassword, setResetPassword] = useState({
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(null);

  // Validate token exists
  useEffect(() => {
    if (!token || typeof token !== "string" || token.trim().length === 0) {
      toast.error("Invalid reset link");
      navigate("/login");
    }
  }, [token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setResetPassword({ ...resetPassword, [name]: value });

    // Check password strength as user types
    if (name === "password" && value) {
      const strength = validatePasswordStrength(value);
      setPasswordStrength(strength);
    }
  };

  const validateForm = () => {
    if (!resetPassword.password) {
      toast.warning("Please enter a password");
      return false;
    }

    if (resetPassword.password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return false;
    }

    const strength = validatePasswordStrength(resetPassword.password);
    if (!strength.isStrong) {
      const missing = [];
      if (!strength.requirements.uppercase) missing.push("uppercase letter");
      if (!strength.requirements.lowercase) missing.push("lowercase letter");
      if (!strength.requirements.number) missing.push("number");
      if (!strength.requirements.special) missing.push("special character");
      toast.error(
        `Password must include at least one ${missing.join(", ")}`
      );
      return false;
    }

    if (!resetPassword.confirmPassword) {
      toast.warning("Please confirm your password");
      return false;
    }

    if (resetPassword.password !== resetPassword.confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/user/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            password: resetPassword.password,
            confirmPassword: resetPassword.confirmPassword,
            token,
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Password reset successfully!");
        navigate("/login");
      } else {
        toast.error(
          data.message || "Failed to reset password. Please try again."
        );
      }
    } catch (err) {
      if (err.name === "AbortError") {
        toast.error("Request timeout. Please try again.");
      } else {
        console.error("Password reset error:", err);
        toast.error("Failed to reset password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#20b2aa] to-[#2ec4b6] p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-sm text-center">
        <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
          Reset Password
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Password */}
          <div className="relative">
            <FaLock className="absolute left-3 top-3 text-gray-500 text-lg" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={resetPassword.password}
              onChange={handleChange}
              placeholder="New Password"
              required
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 cursor-pointer text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
            </span>
          </div>

          {/* Password Strength Indicator */}
          {passwordStrength && (
            <div className="text-xs space-y-1">
              <p
                className={
                  passwordStrength.requirements.length
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                ✓ At least 8 characters
              </p>
              <p
                className={
                  passwordStrength.requirements.uppercase
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                ✓ One uppercase letter
              </p>
              <p
                className={
                  passwordStrength.requirements.lowercase
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                ✓ One lowercase letter
              </p>
              <p
                className={
                  passwordStrength.requirements.number
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                ✓ One number
              </p>
              <p
                className={
                  passwordStrength.requirements.special
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                ✓ One special character
              </p>
            </div>
          )}

          {/* Confirm Password */}
          <div className="relative">
            <FaLock className="absolute left-3 top-3 text-gray-500 text-lg" />
            <input
              type={showConfirm ? "text" : "password"}
              name="confirmPassword"
              value={resetPassword.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password"
              required
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <span
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-3 cursor-pointer text-gray-500 hover:text-gray-700"
            >
              {showConfirm ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white font-medium py-3 rounded-xl transition-all ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {loading ? "Updating..." : "Reset Password"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Remember your password?{" "}
          <NavLink to="/login" className="text-[#667eea] hover:underline">
            Login here
          </NavLink>
        </p>
      </div>
    </div>
  );
};

export default UpdatePassword;