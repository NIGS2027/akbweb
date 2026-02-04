import { useState } from "react";
import { toast } from "react-toastify";
import { FaEnvelope } from "react-icons/fa";
import { NavLink } from "react-router-dom";

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");

  const validateEmail = (emailValue) => {
    if (!emailValue) {
      setEmailError("Email is required");
      return false;
    }
    if (!EMAIL_REGEX.test(emailValue)) {
      setEmailError("Please enter a valid email address");
      return false;
    }
    setEmailError("");
    return true;
  };

  const sendEmail = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      return;
    }

    try {
      setLoading(true);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/user/reset-password-token`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
          credentials: "include",
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Reset email sent! Check your inbox.");
        setEmail("");
      } else {
        toast.error(data.message || "Error while sending reset password link");
      }
    } catch (err) {
      if (err.name === "AbortError") {
        toast.error("Request timeout. Please try again.");
      } else {
        console.error("Error:", err);
        toast.error("Something went wrong. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-[#20b2aa] to-[#2ec4b6]">
      <div className="bg-white p-8 rounded-2xl w-full max-w-[400px] shadow-lg flex flex-col items-center">
        <h2 className="text-xl font-semibold mb-2 text-center">Forgot Password</h2>
        <p className="text-gray-600 text-center mb-6 text-sm">
          Enter your registered email, and we’ll send a password reset link.
        </p>

        <form onSubmit={sendEmail} className="flex flex-col gap-4 w-full mb-4">
          <div className="relative">
            <FaEnvelope className="absolute left-3 top-3.5 text-gray-500 text-lg" />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                validateEmail(e.target.value);
              }}
              placeholder="Enter your email address"
              required
              className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 transition ${
                emailError
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
            />
            {emailError && (
              <p className="text-red-500 text-xs mt-1">{emailError}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !!emailError}
            className={`w-full text-white font-medium py-3 rounded-xl transition-all ${
              loading || emailError
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Remember your password?{" "}
          <NavLink to="/login" className="text-blue-600 hover:underline">
            Login here
          </NavLink>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
