import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const GetBookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bookingDetails, setBookingDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const {user}=useAuth();
  const [cancelling, setCancelling] = useState(false);

  // Validate ID format
  useEffect(() => {
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      toast.error('Invalid booking ID');
      navigate('/');
    }
  }, [id, navigate]);

  // Format time to HH:mm
  const formatTime = (time) => time.toString().padStart(2, "0");

  // Confirm booking (admin only)
  const changeBookingStatus = async () => {
    const status = 'Confirmed';
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/booking/change-booking-status/${id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ status }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      const data = await response.json();
      if (data.success) {
        toast.success('Booking confirmed successfully!');
        setBookingDetails((prev) => ({ ...prev, status }));
      } else {
        toast.error(data.message || 'Failed to confirm booking');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        toast.error('Request timeout. Please try again.');
      } else {
        console.error('Error confirming booking:', err);
        toast.error('Failed to confirm booking.');
      }
    }
  };

  // Cancel booking (user)
  const cancelBooking = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking? A cancellation fee of ₹1000 will be applied.')) {
      return;
    }

    setCancelling(true);
    try {
      const bookingReference = bookingDetails.bookingReference;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/booking/cancel-booking`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookingReference }),
          credentials: 'include',
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);
      const data = await response.json();
      if (data.success) {
        toast.success('Booking cancelled successfully!');
        setBookingDetails((prev) => ({ ...prev, status: 'Cancelled' }));
      } else {
        toast.error(data.message || 'Failed to cancel booking');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        toast.error('Request timeout. Please try again.');
      } else {
        console.error('Error cancelling booking:', err);
        toast.error('Failed to cancel booking.');
      }
    } finally {
      setCancelling(false);
    }
  };

  const fetchBookingDetails = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/booking/booking-details/${id}`,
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
      if (data.success && data.booking) {
        setBookingDetails(data.booking);
      } else {
        toast.error(data.message || 'No booking details found');
        navigate('/');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        toast.error('Request timeout. Please try again.');
      } else {
        console.error('Error fetching booking details:', err);
        toast.error('Failed to fetch booking details.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchBookingDetails();
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-600 text-lg">Loading booking details...</p>
      </div>
    );
  }

  // Error state
  if (!bookingDetails) {
    return (
      <div className="flex justify-center items-center h-screen flex-col gap-4">
        <p className="text-red-500 text-lg">Booking not found.</p>
        <button
          onClick={() => navigate('/')}
          className="text-blue-600 hover:underline"
        >
          Go back to home
        </button>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 py-5 px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 text-center mb-4">
          Booking Summary
        </h2>
        <div className="bg-white shadow-lg rounded-2xl p-8 mb-8 border border-gray-200 hover:shadow-xl transition">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-700">
                    Booking Reference:{" "}
                    <span className="text-blue-600 font-bold">
                    #{bookingDetails.bookingReference}
                    </span>
                </h3>
                <h3 className="text-xl font-semibold text-gray-700 ">
                  Booking Status :{" "}
                  <span
                      className={`mt-2 md:mt-0 px-3 py-1 rounded-full text-sm font-medium ${
                      bookingDetails.status === "Confirmed"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                    {bookingDetails.status}
                  </span>
                </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
            {/* Booking Info */}
              <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">
                  Flight Info
                  </h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>
                        <span className="font-medium">Airline:</span>{" "}
                        {bookingDetails.airline}
                    </p>
                    <p>
                        <span className="font-medium">Flight Number:</span>{" "}
                        {bookingDetails.flightNumber}
                    </p>
                    <p>
                        <span className="font-medium">From:</span>{" "}
                        {bookingDetails.departureCity}
                    </p>
                    <p>
                        <span className="font-medium">To:</span>{" "}
                        {bookingDetails.arrivalCity}
                    </p>
                    <p>
                        <span className="font-medium">Departure Airport :</span>{" "}
                        {bookingDetails.departureAirport}
                    </p>
                    <p>
                        <span className="font-medium">Arrival Airport :</span>{" "}
                        {bookingDetails.arrivalAirport}
                    </p>
                    <p>
                        <span className="font-medium">Departure Time:</span>{" "}
                        {new Date(bookingDetails.departureTime).toDateString()}, {formatTime(bookingDetails.departureHH)}:{formatTime(bookingDetails.departureMM)}
                    </p>
                    <p>
                        <span className="font-medium">Arrival Time:</span>{" "}
                        {new Date(bookingDetails.arrivalTime).toDateString()}, {formatTime(bookingDetails.arrivalHH)}:{formatTime(bookingDetails.arrivalMM)}
                    </p>
                    <p>
                        <span className="font-medium">Duration:</span>{" "}
                        {formatTime(bookingDetails.durationHH)}h {formatTime(bookingDetails.durationMM)}m
                    </p>
                    <p>
                        <span className="font-medium">Class:</span>{" "}
                        {bookingDetails.travelClass}
                    </p>
                    <p>
                        <span className="font-medium">Seat Number:</span>{" "}
                        {bookingDetails.seatNumber}
                    </p>
                    <p>
                        <span className="font-medium">Stops:</span>{" "}
                        {bookingDetails.stops || 'Non-Stop'}
                    </p>
                    <p>
                        <span className="font-medium">Stop At:</span>{" "}
                        {bookingDetails.firstStop ||'-'}
                    </p>
                    {
                      bookingDetails.layoverHH  || bookingDetails.layoverMM  ? (
                        <p>
                            <span className="font-medium">Layover Time:</span>{" "}
                            {formatTime(bookingDetails.layoverHH)}h {formatTime(bookingDetails.layoverMM)}m
                        </p>
                      ) : (
                        <p>
                            <span className="font-medium">Layover Time:</span>{" "}
                            -
                        </p>
                      )
                    }
                  </div>
              </div>
              {/* Billing Info */}
              <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">
                  Passenger & Billing Info
                  </h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>
                        <span className="font-medium">Name:</span>{" "}
                        {bookingDetails.fullName} ({bookingDetails.gender})
                    </p>
                    <p>
                        <span className="font-medium">Email:</span>{" "}
                        {bookingDetails.email}
                    </p>
                    <p>
                        <span className="font-medium">Phone:</span>{" "}
                        {bookingDetails.phone}
                    </p>
                    {bookingDetails.passportNumber && (
                        <p>
                        <span className="font-medium">Passport:</span>{" "}
                        {bookingDetails.passportNumber}
                        </p>
                    )}
                    {bookingDetails.passportExpiryDate && (
                        <p>
                        <span className="font-medium">Passport Expiry Date:</span>{" "}
                        {new Date(bookingDetails.passportExpiryDate).toLocaleDateString('en-GB')}
                        </p>
                    )}
                    {bookingDetails.dateOfBirth && (
                        <p>
                        <span className="font-medium">DOB:</span>{" "}
                        {new Date(bookingDetails.dateOfBirth).toLocaleDateString('en-GB')}
                        </p>
                    )}
                    <p>
                        <span className="font-medium">Booking Date:</span>{" "}
                        {new Date(bookingDetails.createdAt).toLocaleDateString('en-GB')}
                    </p>
                  </div>
              </div>
            </div>

            {/* Divider */}
            <div className="my-6 border-t border-gray-200"></div>

            {/* Payment Info */}
            <div className="grid md:grid-cols-2 gap-8">
            <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">
                Payment Details
                </h4>
                <div className="space-y-2 text-sm text-gray-600">
                <p>
                    <span className="font-medium">Payment Method:</span>{" "}
                    {bookingDetails.paymentMethod || "—"}
                </p>
                <p>
                    <span className="font-medium">Tax:</span> -
                </p>
                <p>
                    <span className="font-medium">Total Payment:</span>{" "}
                    {`₹${parseFloat(bookingDetails.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}`}
                </p>
                </div>
            </div>

            <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">
                Note
                </h4>
                <p className="text-sm text-gray-600">
                If you want to cancel your booking, the cancellation fee is{" "}
                <span className="font-semibold text-red-500">₹1000</span>.
                </p>
            </div>
            </div>
        </div>
        {/* Action buttons */}
        <div className="flex gap-4">
          {bookingDetails.status !== 'Confirmed' && user.role==='admin' && (
            <button
              onClick={changeBookingStatus}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition disabled:bg-gray-400"
              disabled={loading}
            >
              Confirm Booking
            </button>
          )}
          {/* {bookingDetails.status !== 'Cancelled' && user.role==='admin' && (
            <button
              onClick={cancelBooking}
              disabled={cancelling || bookingDetails.status === 'Confirmed'}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition disabled:bg-gray-400"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Booking'}
            </button>
          )} */}
        </div>
      </div>
    </div>
  )
}

export default GetBookingDetails
