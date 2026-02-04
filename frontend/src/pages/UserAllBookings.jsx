import { useEffect, useState } from 'react';
import ReusableTable from '../components/ReusableTable';
import { NavLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft } from 'react-icons/fa';

const UserAllBookings = () => {
  const [allBooking, setAllBooking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user bookings from backend and set to state
  const fetchUserBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/booking/user-bookings`,
        {
          method: 'GET',
          credentials: 'include',
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (response.ok && data.success) {
        setAllBooking(Array.isArray(data.bookings) ? data.bookings : []);
      } else {
        const errorMsg = data.message || 'Unable to fetch bookings';
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        const timeoutMsg = 'Request timeout. Please try again.';
        setError(timeoutMsg);
        toast.error(timeoutMsg);
      } else {
        console.error('Error fetching user bookings:', error);
        const errorMsg = 'Failed to load bookings';
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserBookings();
  }, []);

  // Safe date formatter
  const formatDate = (dateString) => {
    try {
      if (!dateString) return '-';
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '-';
      return date.toLocaleDateString('en-GB');
    } catch (err) {
      console.error('Date formatting error:', err);
      return '-';
    }
  };

  // Safe price formatter
  const formatPrice = (price) => {
    try {
      const numPrice = parseFloat(price);
      if (isNaN(numPrice) || numPrice < 0) return '₹0.00';
      return `₹${numPrice.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    } catch (err) {
      console.error('Price formatting error:', err);
      return '₹0.00';
    }
  };

  // Define columns for ReusableTable
  const bookingColumns = [
    {
      header: 'Booking ID',
      accessor: 'bookingReference',
      render: (booking) => booking.bookingReference || '-',
    },
    {
      header: 'Airline',
      accessor: 'airline',
      render: (booking) => booking.airline || '-',
    },
    {
      header: 'Passenger Name',
      accessor: 'fullName',
      render: (booking) => booking.fullName || '-',
    },
    {
      header: 'Route',
      accessor: 'route',
      render: (booking) => (
        <>
          <span className="font-medium">{booking.departureCity || 'N/A'}</span>
          <span className="mx-1 text-gray-500">→</span>
          <span className="font-medium">{booking.arrivalCity || 'N/A'}</span>
        </>
      ),
    },
    {
      header: 'Departure',
      accessor: 'departureTime',
      render: (booking) => formatDate(booking.departureTime),
    },
    {
      header: 'Arrival',
      accessor: 'arrivalTime',
      render: (booking) => formatDate(booking.arrivalTime),
    },
    {
      header: 'Price',
      accessor: 'price',
      render: (booking) => formatPrice(booking.price),
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (booking) => (
        <span
          className={`font-medium ${
            booking.status === 'Confirmed'
              ? 'text-green-600'
              : booking.status === 'Pending'
              ? 'text-yellow-600'
              : 'text-gray-600'
          }`}
        >
          {booking.status || '-'}
        </span>
      ),
    },
    {
      header: 'Action',
      accessor: 'action',
      render: (booking) => (
        <NavLink to={`/user-booking-details/${booking.id || booking._id}`}>
          <button className="px-3 py-1 text-xs font-semibold text-white bg-blue-500 rounded hover:bg-blue-600 transition duration-150 ease-in-out">
            View
          </button>
        </NavLink>
      ),
    },
  ];

  return (
    <div className="p-6 bg-white min-h-screen">
      <h2 className="mb-4 text-2xl font-bold text-gray-800">My Bookings</h2>

      {error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          <p>{error}</p>
          <button
            onClick={fetchUserBookings}
            className="mt-2 text-sm text-blue-600 hover:underline font-medium"
          >
            Try again
          </button>
        </div>
      ) : null}

      {/* Use the ReusableTable component */}
      <ReusableTable
        data={allBooking}
        columns={bookingColumns}
        caption="Bookings"
        loading={loading}
      />

      {/* Back Button */}
      <div className="mt-6">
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

export default UserAllBookings;
