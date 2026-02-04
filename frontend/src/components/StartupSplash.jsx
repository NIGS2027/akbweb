import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

/**
 * StartupSplash Component
 * Displays a loading screen while waiting for backend database to be ready
 * Polls /api/v1/ready endpoint until database is connected
 */
const StartupSplash = ({ children, maxWaitTime = 120000 }) => {
  const [isReady, setIsReady] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    let pollInterval;
    let timeoutId;
    let startTime = Date.now();
    let hasShownSuccessToast = false; // Track if success toast was shown

    const checkBackendReady = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/v1/ready`,
          {
            method: "GET",
            credentials: "include",
            signal: AbortSignal.timeout(5000), // 5 second timeout per check
          }
        );

        const data = await response.json();

        if (response.ok && data.dbConnected) {
          setIsReady(true);
          setIsChecking(false);
          setError(null);
          
          // Only show success toast once
          if (!hasShownSuccessToast) {
            toast.success("✅ System ready! Initializing...");
            hasShownSuccessToast = true;
          }
          
          // Clear intervals once ready
          clearInterval(pollInterval);
        } else {
          // Still waiting for DB
          setError(data.error || "Waiting for database...");
        }
      } catch (err) {
        // Network error or timeout - keep polling
        if (err.name === "AbortError") {
          setError("Connection timeout, retrying...");
        } else {
          setError("Connecting to server...");
        }
      }

      // Update elapsed time
      const now = Date.now();
      setElapsedTime(Math.floor((now - startTime) / 1000));

      // Check if exceeded max wait time (2 minutes by default)
      if (now - startTime > maxWaitTime) {
        setIsChecking(false);
        setError(
          "Backend is taking too long to initialize. Please refresh the page."
        );
        toast.error(
          "❌ Backend initialization timeout. Please refresh the page."
        );
        clearInterval(pollInterval); // Stop polling on timeout
      }
    };

    // Check immediately
    checkBackendReady();

    // Poll every 2 seconds until ready or timeout
    pollInterval = setInterval(checkBackendReady, 2000);

    // Cleanup
    return () => {
      clearInterval(pollInterval);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [maxWaitTime]);

  // Show loading splash until backend is ready
  if (!isReady) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        {/* Main splash content */}
        <div className="text-center">
          {/* Logo / App Name */}
          <div className="mb-8">
            <h1 className="text-5xl font-bold text-white mb-2">
              AKB Travels
            </h1>
            <p className="text-slate-300 text-sm">Flight Booking System</p>
          </div>

          {/* Spinner Animation */}
          <div className="mb-8">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 border-r-blue-500 animate-spin"></div>
            </div>
          </div>

          {/* Status Message */}
          <div className="mb-6">
            <p className="text-white text-lg font-semibold mb-2">
              {isChecking
                ? "Initializing System..."
                : error || "Finalizing setup..."}
            </p>

            {/* Error or Status details */}
            {error && (
              <p className="text-slate-400 text-sm max-w-xs mx-auto">
                {error}
              </p>
            )}

            {isChecking && elapsedTime > 0 && (
              <p className="text-slate-500 text-xs mt-3">
                {elapsedTime < 30
                  ? `Please wait... (${elapsedTime}s)`
                  : `This is taking longer than usual... (${elapsedTime}s)`}
              </p>
            )}
          </div>

          {/* Progress indicator */}
          {isChecking && (
            <div className="w-48 h-1 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((elapsedTime / 30) * 100, 90)}%`,
                }}
              ></div>
            </div>
          )}

          {/* Error retry button */}
          {!isChecking && error && (
            <button
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Retry
            </button>
          )}
        </div>

        {/* Footer message */}
        <div className="absolute bottom-6 text-center text-slate-500 text-xs">
          <p>Database connection may take up to 90 seconds on first load</p>
        </div>
      </div>
    );
  }

  // Render children once ready
  return children;
};

export default StartupSplash;
