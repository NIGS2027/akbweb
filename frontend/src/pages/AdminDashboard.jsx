import React from 'react'
import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify';
import {
  Plane,
  Clock,
  Users,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  IndianRupee,
} from "lucide-react";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const AdminDashboard = () => {
  const [user, setUser] = useState({});
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [profileStats, setProfileStats] = useState({ total: 0, pending: 0, confirmed:0, spent: 0 });
  const navigate = useNavigate();

  // Fetch user & booking data
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/get-admin-profile`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          signal: controller.signal
        });
        clearTimeout(timeout);

        const data = await res.json();

        if (data.success) {
          setUser(data.users || {});
          const bookingsData = Array.isArray(data.bookings) ? data.bookings : [];
          setBookings(bookingsData);

          // Compute booking stats
          const total = bookingsData.length;
          const pending = bookingsData.filter(b => b.status === "PENDING").length;
          const confirmed = bookingsData.filter(b => b.status === "Confirmed").length;
          const spent = bookingsData.reduce((sum, b) => sum + (Number(b.price) || 0), 0);

          setProfileStats({ total, pending, confirmed, spent });
          setError(null);
        }
        else {
          const errorMsg = data.message || "Failed to fetch admin profile";
          setError(errorMsg);
          toast.error(errorMsg);
        }
      } catch (err) {
        const errorMsg = err.name === 'AbortError' 
          ? 'Request timeout - server took too long to respond'
          : err.message || "Error fetching profile data";
        console.error("Error fetching profile:", err);
        setError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  // logout handler
  const handleLogout = async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/user/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        signal: controller.signal
      });
      clearTimeout(timeout);

      const data = await response.json();

      if (data.success) {
        toast.success("Logged out successfully");
        navigate('/login');
      } else {
        toast.error("Logout failed: " + data.message);
      }
    } catch (error) {
      const errorMsg = error.name === 'AbortError' 
        ? 'Logout request timeout'
        : error.message || "Something went wrong during logout";
      console.error("Logout error:", error);
      toast.error(errorMsg);
    }
  };

  // ✅ Stats data
  const stats = [
    {
      title: "Total Bookings",
      value: bookings.length,
      icon: <Plane size={28} />,
      color: "bg-teal-500",
      trend: "+12% from last month",
    },
    {
      title: "Pending Bookings",
      value: profileStats.pending,
      icon: <Clock size={28} />,
      color: "bg-yellow-500",
      trend: "-5% this week",
    },
    {
      title: "Total Revenue",
      value: `₹${profileStats.spent.toLocaleString()}`,
      icon: <IndianRupee size={28} />,
      color: "bg-green-500",
      trend: "+22% this quarter",
    },
    {
      title: "Total Agents",
      value: user.length,
      icon: <Users size={28} />,
      color: "bg-indigo-500",
      trend: "+3 new this month",
    },
  ];

  // ✅ Dummy chart data
  const chartData = [
    { month: "Jan", bookings: 320 },
    { month: "Feb", bookings: 410 },
    { month: "Mar", bookings: 390 },
    { month: "Apr", bookings: 460 },
    { month: "May", bookings: 510 },
    { month: "Jun", bookings: 480 },
    { month: "Jul", bookings: 530 },
  ];

  // ✅ Management sections
  const sections = [
    {
      title: "Flight Management",
      links: [
        { path: "/add-flight", label: "Add Flight" },
        { path: "/all-listed-flights", label: "View Flights" },
        { path: "/all-bookings", label: "View All Bookings" },
      ],
      icon: "✈️",
    },
    {
      title: "Agent Management",
      links: [
        { path: "/add-agent", label: "Add Agent" },
        { path: "/view-all-agents", label: "View Agents" },
        { path: "/update-agent", label: "Update Agent" },
      ],
      icon: "👤",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ✅ Header */}
      <header className="bg-teal-700 text-white py-4 px-6 shadow-md flex items-center justify-between">
        <h2 className="text-lg sm:text-xl md:text-2xl font-semibold tracking-wide flex items-center gap-2">
          ✈️ <span>AKB Travels Pvt Ltd, SIKAR</span>
        </h2>

        <div>
          <button 
            onClick={handleLogout} 
            disabled={loading}
            className={`font-semibold px-4 py-2 rounded-lg shadow transition text-sm sm:text-base ${
              loading 
                ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                : 'bg-white text-teal-700 hover:bg-gray-100'
            }`}
          >
            {loading ? 'Loading...' : 'Logout'}
          </button>
        </div>
      </header>


      <main className="flex-grow px-6 py-8 space-y-10">
        {/* Error Banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            ⚠️ {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
              <p className="mt-4 text-gray-600 font-medium">Loading dashboard...</p>
            </div>
          </div>
        ) : (
          <>
        {/* ✅ Stats Section */}
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item, index) => (
            <div
              key={index}
              className="bg-white p-5 rounded-2xl shadow-md hover:shadow-lg transition duration-300"
            >
              <div className="flex items-center justify-between">
                <div className={`${item.color} text-white p-3 rounded-xl shadow-sm`}>
                  {item.icon}
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500 font-medium">{item.title}</p>
                  <h3 className="text-2xl font-bold text-gray-800">{item.value}</h3>
                  <p className="text-xs text-green-600 mt-1">{item.trend}</p>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* ✅ Management Cards (Flights + Agents) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {sections.map((section, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-300 p-6"
            >
              <h3 className="text-xl font-semibold text-teal-700 flex items-center gap-2 mb-4">
                <span className="text-2xl">{section.icon}</span>
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link, i) => (
                  <li key={i}>
                    <NavLink
                      to={link.path}
                      className={({ isActive }) =>
                        `block w-full bg-teal-700 text-white hover:bg-teal-400 text-center rounded-lg px-4 py-2 transition-all duration-200 ${
                          isActive ? "font-medium" : ""
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* ✅ Charts + Status */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bookings Trend Chart */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold text-gray-800">Booking Trends</h2>
              <TrendingUp className="text-teal-600" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="month" stroke="#555" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="bookings"
                  stroke="#14b8a6"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Current Status */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Current Status
            </h2>
            <ul className="space-y-3">
              <li className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 text-gray-700">
                  <CheckCircle className="text-green-500" />
                  Confirmed Flights
                </div>
                <span className="font-semibold text-gray-800">{profileStats.confirmed}</span>
              </li>
              <li className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 text-gray-700">
                  <AlertCircle className="text-yellow-500" />
                  Pending Approvals
                </div>
                <span className="font-semibold text-gray-800">{profileStats.pending}</span>
              </li>
              <li className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 text-gray-700">
                  <Plane className="text-blue-500" />
                  Total Routes Active
                </div>
                <span className="font-semibold text-gray-800">72</span>
              </li>
            </ul>
          </div>
        </section>

        {/* ✅ Recent Transactions Table */}
        <section className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Recent Bookings
          </h2>
          {bookings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg">No bookings found</p>
              <p className="text-sm mt-2">Start adding flights to see bookings here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-gray-700">
                <thead className="bg-teal-600 text-white text-left">
                  <tr>
                    <th className="py-3 px-4 rounded-tl-lg">Ref No</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Route</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 rounded-tr-lg text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b, i) => (
                    <tr
                      key={i}
                      className="border-b last:border-none hover:bg-gray-50 transition"
                    >
                      <td className="py-3 px-4 font-medium">{b.bookingReference || '-'}</td>
                      <td className="py-3 px-4">{b.fullName || '-'}</td>
                      <td className="py-3 px-4">{b.departureCity || '-'} → {b.arrivalCity || '-'}</td>
                      <td className="py-3 px-4">
                        {b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-GB') : '-'}
                      </td>
                      <td
                        className={`py-3 px-4 font-semibold ${
                          b.status === "Confirmed"
                            ? "text-green-600"
                            : "text-yellow-600"
                        }`}
                      >
                        {b.status || '-'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        ₹{b.price ? parseFloat(b.price).toLocaleString() : '0'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        </>
        )}
      </main>

      {/* ✅ Footer */}
      <footer className="bg-teal-700 text-white py-2 text-center text-sm">
        © 2025–2026 AKB Travels Pvt Ltd, Sikar | Developed by{" "}
        <span className="font-semibold">NI GLOBAL SOFT (ISO 9001:2015)</span> |
        📞 +91 9982134193
      </footer>
    </div>
  );
};

export default AdminDashboard
