import { NavLink } from 'react-router-dom';
import { FaLock, FaHome, FaArrowLeft } from 'react-icons/fa';

const NotAuthorized = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-red-50 to-red-100 p-4">
      <div className="text-center max-w-md">
        {/* Error Icon */}
        <div className="mb-6">
          <FaLock className="text-6xl text-red-500 mx-auto" aria-hidden="true" />
        </div>

        {/* Error Code */}
        <h1 className="text-5xl font-bold text-red-600 mb-2">403</h1>

        {/* Error Title */}
        <h2 className="text-2xl font-semibold text-gray-800 mb-3">Access Denied</h2>

        {/* Error Description */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          You do not have permission to access this resource. If you believe this is a mistake, please contact our support team.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <NavLink
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
            aria-label="Go to home page"
          >
            <FaHome /> Go Home
          </NavLink>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition"
            aria-label="Go back to previous page"
          >
            <FaArrowLeft /> Go Back
          </button>
        </div>

        {/* Support Message */}
        <p className="text-sm text-gray-500 mt-8">
          Need help?{' '}
          <NavLink to="/contact" className="text-blue-600 hover:underline">
            Contact support
          </NavLink>
        </p>
      </div>
    </div>
  );
};

export default NotAuthorized;
