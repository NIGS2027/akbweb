import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PropTypes from 'prop-types';

/**
 * AdminRoute Component
 * Protects admin-only routes by checking user authentication and role
 * Redirects non-admin users to login or not-authorized page
 */
const AdminRoute = ({ children }) => {
  const { loading, isLoggedIn, user, error } = useAuth();

  // Loading state with professional UI
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center p-6">
          <p className="text-red-600 text-lg font-semibold mb-4">Error loading authentication</p>
          <p className="text-gray-600 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  // Not logged in - redirect to login
  if (!isLoggedIn) return <Navigate to="/login" replace />;

  // User exists but not admin
  if (!user || user.role !== "admin") {
    return <Navigate to="/not-authorized" replace />;
  }

  return children;
};

export default AdminRoute;

AdminRoute.propTypes = {
  children: PropTypes.node.isRequired
};
