import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaUser, FaArrowLeft } from "react-icons/fa";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, spent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch user & booking data
  useEffect(() => {
    const fetchProfileData = async () => {
      setLoading(true);
      setError(null);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const res = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/v1/user/profile`,
          {
            credentials: "include",
            signal: controller.signal,
          }
        );

        clearTimeout(timeoutId);

        const data = await res.json();

        if (data.success && data.user) {
          setUser(data.user);
          setBookings(Array.isArray(data.bookings) ? data.bookings : []);

          // Compute booking stats with safe value access
          const bookingList = Array.isArray(data.bookings) ? data.bookings : [];
          const total = bookingList.length;
          const pending = bookingList.filter((b) => b.status === "Pending" || b.status === "PENDING").length;
          const spent = bookingList.reduce((sum, b) => {
            const price = parseFloat(b.price) || 0;
            return sum + (price > 0 ? price : 0);
          }, 0);

          setStats({ total, pending, spent });
        } else {
          setError(data.message || "Failed to load profile");
          toast.error(data.message || "Failed to load profile");
        }
      } catch (err) {
        if (err.name === "AbortError") {
          setError("Request timeout");
          toast.error("Request timeout. Please try again.");
        } else {
          console.error("Error fetching profile:", err);
          setError("Failed to load profile");
          toast.error("Failed to load profile");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  const handleEditProfile = () => {
    navigate("/edit-profile");
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E8F0FE] to-[#F9FAFB] py-12 px-6 flex items-center justify-center">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    );
  }

  // Error state
  if (error || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E8F0FE] to-[#F9FAFB] py-12 px-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || "Failed to load profile"}</p>
          <NavLink
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-700 transition"
          >
            <FaArrowLeft /> Back to Home
          </NavLink>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E8F0FE] to-[#F9FAFB] py-12 px-6">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-lg p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b pb-6">
          <div className="flex items-center gap-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{user.fullName || "User Name"}</h1>
              <p className="text-gray-500">{user.email}</p>
              <p className="text-sm text-gray-400 mt-1">
                Member since: {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-GB') : "N/A"}
              </p>
              <p className="text-sm text-gray-400 mt-1">{user.phoneNumber}</p>
            </div>
          </div>
          <button
            onClick={handleEditProfile}
            className="px-5 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition"
            aria-label="Edit your profile"
          >
            Edit Profile
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 text-center">
            <h3 className="text-gray-500 mb-2">Total Bookings</h3>
            <p className="text-3xl font-bold text-indigo-700">{stats.total}</p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 text-center">
            <h3 className="text-gray-500 mb-2">Pending</h3>
            <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
            <h3 className="text-gray-500 mb-2">Total Spent</h3>
            <p className="text-3xl font-bold text-green-700">₹{stats.spent.toLocaleString()}</p>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Bookings</h2>

          {bookings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-gray-700 text-sm">
                    <th className="py-3 px-4 text-left">Flight</th>
                    <th className="py-3 px-4 text-left">Route</th>
                    <th className="py-3 px-4 text-left">Departure Date</th>
                    <th className="py-3 px-4 text-left">Price</th>
                    <th className="py-3 px-4 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id || b.id} className="border-b hover:bg-gray-50 transition">
                      <td className="py-3 px-4 font-medium">{b.flightNumber || "-"}</td>
                      <td className="py-3 px-4">
                        {b.departureCity || "N/A"} → {b.arrivalCity || "N/A"}
                      </td>
                      <td className="py-3 px-4 text-gray-500">
                        {b.departureTime
                          ? new Date(b.departureTime).toLocaleDateString("en-GB")
                          : "N/A"}
                      </td>
                      <td className="py-3 px-4 text-green-600 font-semibold">
                        ₹{parseFloat(b.price || 0).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td
                        className={`py-3 px-4 font-medium ${
                          b.status === "Confirmed"
                            ? "text-green-600"
                            : b.status === "Pending"
                            ? "text-yellow-600"
                            : "text-gray-600"
                        }`}
                      >
                        {b.status || "Unknown"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <FaUser className="text-4xl text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No bookings yet. Start your journey!</p>
            </div>
          )}
        </div>
      </div>
      {/* Back Button */}
      <div className="mt-6 mx-6">
        <NavLink
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gray-600 border border-gray-600 rounded-md shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition duration-150 ease-in-out"
        >
          <FaArrowLeft /> Back to Home
        </NavLink>
      </div>
    </div>
  );
};


export default ProfilePage;
