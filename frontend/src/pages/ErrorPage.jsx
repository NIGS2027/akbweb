import React from 'react'
import { useRouteError, useNavigate } from 'react-router-dom'

const ErrorPage = () => {
  const error = useRouteError();
  const navigate = useNavigate();
  
  // Extract safe error information
  const status = error?.status || 500;
  const statusText = error?.statusText || 'Unknown Error';
  const message = error?.data || 'Something went wrong. Please try again.';
  
  // User-friendly error messages based on status code
  const getErrorMessage = (status) => {
    const messages = {
      404: "Page not found. The resource you're looking for doesn't exist.",
      403: "Access denied. You don't have permission to access this resource.",
      401: "Unauthorized. Please log in to continue.",
      500: "Server error. Please try again later.",
      503: "Service unavailable. Please try again later.",
    };
    return messages[status] || message;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {/* Error Icon */}
        <div className="mb-6">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-red-100">
            <span className="text-3xl">⚠️</span>
          </div>
        </div>

        {/* Status Code */}
        <h1 className="text-5xl font-bold text-red-600 mb-2">{status}</h1>

        {/* Error Title */}
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          {statusText}
        </h2>

        {/* Error Message */}
        <p className="text-gray-600 text-sm mb-6">
          {getErrorMessage(status)}
        </p>

        {/* Developer Info (only show status details, not raw error object) */}
        {process.env.NODE_ENV === 'development' && error && (
          <div className="bg-gray-100 rounded p-3 mb-6 text-left">
            <p className="text-xs text-gray-700 font-mono break-words">
              <strong>Debug:</strong> {statusText}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition duration-150"
          >
            Go to Home
          </button>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-gray-300 text-gray-800 rounded-lg font-medium hover:bg-gray-400 transition duration-150"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  )
}

export default ErrorPage