import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import FlightDetails from "../components/FlightDetails";
import PassengerDetails from "../components/PassengerDetails";

const Booking = () => {
  const [flightError, setFlightError] = useState(null);
  const [passengerError, setPassengerError] = useState(null);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Error Banner */}
        {(flightError || passengerError) && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <span className="text-red-600 text-xl">⚠️</span>
            <div>
              <h3 className="font-semibold text-red-800">Booking Error</h3>
              <p className="text-red-700 text-sm">{flightError || passengerError}</p>
            </div>
          </div>
        )}

        {/* Flight Details Card */}
        <FlightDetails onError={setFlightError} />

        {/* Passenger Details Card */}
        <PassengerDetails onError={setPassengerError} />
        {/* --- Separator and Back Button --- */}
        <div className="mt-6 mx-6">
            <NavLink to="/"
                className='inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gray-600 border border-gray-600 rounded-md shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition duration-150 ease-in-out'>
                &larr; Back to Home
            </NavLink>
        </div>
      </div>
    </div>
  );
};

export default Booking;