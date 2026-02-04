import line from '../assets/line.svg'
import { FaSuitcase, FaSuitcaseRolling, FaClock } from "react-icons/fa";
import { useLocation } from 'react-router-dom';

const FlightDetails = () => {
  const location=useLocation()
  const flight=location.state?.flight;
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Invalid Date";
      return date.toDateString();
    } catch {
      return "Invalid Date";
    }
  };

  // Format time to HH:mm
  const formatTime = (time) => {
    if (time === null || time === undefined || isNaN(time)) return "00";
    return time.toString().padStart(2, "0");
  };
  const stops = flight?.flight_segments?.length || 0;
  const stopLabel = stops === 0 ? "Non-stop" : `${stops} Stop${stops > 1 ? "s" : ""}`;

  function getSlicePart(str) {
    if (!str) return "";
    let start = str.lastIndexOf("(");
    return start > 0 ? str.slice(0,start).trim() : str;
  }
  if (!flight) return <p className="text-gray-600 text-center py-4">No flight data found.</p>;

  return (
    <div className="bg-white rounded-2xl shadow-md p-5 sm:p-6 border border-gray-200">
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900">
          {flight.From_City} <span className="mx-1 sm:mx-2 text-indigo-600">→</span> {flight.To_City}
        </h2>
        <p className="text-gray-600 text-sm sm:text-base">
          {formatDate(flight.Dep_Date)} • {stopLabel} • {formatTime(flight.Duration_HH)}h {formatTime(flight.Duration_MM)}m • {flight.Flight_Class}
        </p>
      </div>

      {/* Airline */}
      <div className="flex items-center gap-2 mb-5">
        <p className="font-medium text-gray-800 text-sm sm:text-base">{flight.Flight_Name} • {flight.Flight_Number}</p>
      </div>

      {/* Timeline */}
      <div className="flex items-center justify-between mb-5">
        {/* Departure */}
        <div className="text-left flex-1">
          <p className="text-xs text-gray-500">{formatDate(flight.Dep_Date)}</p>
          <h3 className="text-2xl font-bold text-gray-900">{formatTime(flight.Dep_HH)}:{formatTime(flight.Dep_MM)}</h3>
          <p className="font-semibold text-gray-800">{getSlicePart(flight.From_City)}</p>
          <p className="text-xs text-gray-600">
            {flight.From_Terminal}
          </p>
        </div>

        {/* Duration */}
        <div className="flex flex-col items-center px-3 sm:px-6">
          <p className="text-xs font-medium text-gray-500 mb-2">{formatTime(flight.Duration_HH)}h {formatTime(flight.Duration_MM)}m</p>
          <div className="w-20 sm:w-28 border-t border-gray-300 relative">
            <span className="absolute -top-1 left-0 w-2 h-2 rounded-full bg-gray-400"></span>
            <span className="absolute -top-1 right-0 w-2 h-2 rounded-full bg-gray-400"></span>
          </div>
        </div>

        {/* Arrival */}
        <div className="text-right flex-1">
          <p className="text-xs text-gray-500">{formatDate(flight.Arrival_Date)}</p>
          <h3 className="text-2xl font-bold text-gray-900">{formatTime(flight.Arrival_HH)}:{formatTime(flight.Arrival_MM)}</h3>
          <p className="font-semibold text-gray-800">{getSlicePart(flight.To_City)}</p>
          <p className="text-xs text-gray-600">
            {flight.To_Terminal}
          </p>
        </div>
      </div>

      {/* Flight Segments */}
      <div className="space-y-6">
        {flight.flight_segments && flight.flight_segments.length > 0 ? (
          flight.flight_segments.map((segment, index) => (
            <div key={`segment-${index}`}>
              {/* Layover (except after last segment) */}
              {index < flight.flight_segments.length && (
                <div className="flex justify-center mt-3">
                  <div className="bg-yellow-50 border border-yellow-200 px-4 py-2 rounded-lg text-yellow-800 text-sm font-medium">
                    Layover in {getSlicePart(segment.from_city)} - {formatTime(segment.Layover_HH)}h {formatTime(segment.Layover_MM)}m
                  </div>
                </div>
              )}

              {/* Segment Timeline */}
              <div className="flex items-center justify-between">
                {/* Departure */}
                <div className="text-left flex-1">
                  <p className="text-xs text-gray-500">{formatDate(segment.dep_date)}</p>
                  <h3 className="text-2xl font-bold text-gray-900">{formatTime(segment.dep_hh)}:{formatTime(segment.dep_mm)}</h3>
                  <p className="font-semibold text-gray-800">{getSlicePart(segment.from_city)}</p>
                  <p className="text-xs text-gray-600">{segment.terminal_from || "N/A"}</p>
                </div>

                {/* Duration */}
                <div className="flex flex-col items-center px-3 sm:px-6">
                  <p className="text-xs font-medium text-gray-500 mb-2">{formatTime(segment.Duration_HH)}h {formatTime(segment.Duration_MM)}m</p>
                  <div className="w-20 sm:w-28 border-t border-gray-300 relative">
                    <span className="absolute -top-1 left-0 w-2 h-2 rounded-full bg-gray-400"></span>
                    <span className="absolute -top-1 right-0 w-2 h-2 rounded-full bg-gray-400"></span>
                  </div>
                </div>

                {/* Arrival */}
                <div className="text-right flex-1">
                  <p className="text-xs text-gray-500">{formatDate(segment.arr_date)}</p>
                  <h3 className="text-2xl font-bold text-gray-900">{formatTime(segment.arr_hh)}:{formatTime(segment.arr_mm)}</h3>
                  <p className="font-semibold text-gray-800">{getSlicePart(segment.to_city)}</p>
                  <p className="text-xs text-gray-600">{segment.terminal_to || "N/A"}</p>
                </div>
              </div>
            </div>
          ))
        ) : null}
      </div>
      {/* Extra Info */}
      <div className="flex flex-col gap-3">
        {/* On-time */}
        <div className="flex items-center gap-2 text-green-600 font-medium text-sm">
          <FaClock /> 100% On-time
        </div>

        {/* Baggage */}
        <div className="space-y-1 text-gray-700 text-sm">
          <div className="flex items-center gap-2">
            <FaSuitcaseRolling className="text-indigo-600" />
            <span>Check-in: <b>{flight.Checked_In_Baggage || "N/A"} kg per adult</b></span>
          </div>
          <div className="flex items-center gap-2">
            <FaSuitcase className="text-indigo-600" />
            <span>Cabin: <b>{flight.Cabin_Baggage || "N/A"} kg per adult</b></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightDetails;
