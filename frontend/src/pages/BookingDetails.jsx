import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const BookingDetails = () => {
  const [allBookingDetails, setAllBookingDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const {id}=useParams();
  // Format time to HH:mm
  const formatTime = (time) => time.toString().padStart(2, "0");


  const fetchBookingDetails = async () => {
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/booking/get-flight-details/${id}`,
        {
          method: "GET",
          credentials: "include",
          signal: controller.signal
        }
      );
      
      const data = await response.json();
      if (Array.isArray(data.flightDetails)) {
        setAllBookingDetails(data.flightDetails);
      } else {
        setAllBookingDetails([]);
      }
    } catch (error) {
      console.error("Error fetching booking details:", error);
      setError(error.name === 'AbortError' ? 'Request timeout. Please try again.' : error.message);
      setAllBookingDetails([]);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchBookingDetails();
    }
  }, [id]);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 text-center mb-10">
          Booking Summary
        </h2>

        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600 font-medium">Loading booking details...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <span className="text-red-600 text-xl">⚠️</span>
            <div>
              <h3 className="font-semibold text-red-800">Error Loading Booking</h3>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        )}

        {!loading && allBookingDetails.length === 0 ? (
          <p className="text-center text-gray-500">No bookings found.</p>
        ) : (
          allBookingDetails.map((booking) => (
            <div
              key={booking.id}
              className="bg-white shadow-lg rounded-2xl p-8 mb-8 border border-gray-200 hover:shadow-xl transition"
            >
              {/* Header */}
              <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-700">
                  Booking Reference:{" "}
                  <span className="text-blue-600 font-bold">
                    #{booking.bookingReference}
                  </span>
                </h3>
                <h3 className="text-xl font-semibold text-gray-700 ">
                  Booking Status :{" "}
                  <span
                      className={`mt-2 md:mt-0 px-3 py-1 rounded-full text-sm font-medium ${
                      booking.status === "Confirmed"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                    {booking.status}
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
                      {booking.airline}
                    </p>
                    <p>
                      <span className="font-medium">Flight Number:</span>{" "}
                      {booking.flightNumber}
                    </p>
                    <p>
                      <span className="font-medium">From:</span>{" "}
                      {booking.departureCity}
                    </p>
                    <p>
                      <span className="font-medium">To:</span>{" "}
                      {booking.arrivalCity}
                    </p>
                    <p>
                      <span className="font-medium">Departure Airport :</span>{" "}
                      {booking.departureAirport}
                    </p>
                    <p>
                      <span className="font-medium">Arrival Airport :</span>{" "}
                      {booking.arrivalAirport}
                    </p>
                    <p>
                      <span className="font-medium">Departure Time:</span>{" "}
                      {new Date(booking.departureTime).toDateString()}, {formatTime(booking.departureHH)}:{formatTime(booking.departureMM)}
                    </p>
                    <p>
                      <span className="font-medium">Arrival Time:</span>{" "}
                      {new Date(booking.arrivalTime).toDateString()}, {formatTime(booking.arrivalHH)}:{formatTime(booking.arrivalMM)}
                    </p>
                    <p>
                      <span className="font-medium">Duration:</span>{" "}
                        {formatTime(booking.durationHH)}h {formatTime(booking.durationMM)}m
                    </p>
                    <p>
                      <span className="font-medium">Class:</span>{" "}
                      {booking.travelClass}
                    </p>
                    <p>
                      <span className="font-medium">Seat:</span>{" "}
                      {booking.seatNumber}
                    </p>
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
                      {booking.fullName} ({booking.gender})
                    </p>
                    <p>
                      <span className="font-medium">Email:</span>{" "}
                      {booking.email}
                    </p>
                    <p>
                      <span className="font-medium">Phone:</span>{" "}
                      {booking.phone}
                    </p>
                    {booking.passportNumber && (
                      <p>
                        <span className="font-medium">Passport:</span>{" "}
                        {booking.passportNumber}
                      </p>
                    )}
                    {booking.dateOfBirth && (
                      <p>
                        <span className="font-medium">DOB:</span>{" "}
                        {booking.dateOfBirth ? new Date(booking.dateOfBirth).toLocaleDateString('eng-in') : '—'}
                      </p>
                    )}
                    <p>
                      <span className="font-medium">Booking Date:</span>{" "}
                      {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('eng-in') : '—'}
                    </p>
                    <p>
                      <span className="font-medium">Passport Expiry Date:</span>{" "}
                      {booking.passportExpiryDate ? new Date(booking.passportExpiryDate).toLocaleDateString('eng-in') : '—'}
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
                      {booking.paymentMethod || "—"}
                    </p>
                    <p>
                      <span className="font-medium">Price:</span>{" "}
                      ₹{booking.price ? booking.price : '0.00'}
                    </p>
                    <p>
                      <span className="font-medium">Tax:</span> 10%
                    </p>
                    <p>
                      <span className="font-medium">Total Payment:</span>{" "}
                      ₹{booking.price ? Number(booking.price) + 100 : '100.00'}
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
          ))
        )}
      </div>
    </div>
  );
};

export default BookingDetails;
