import { FaPlaneDeparture, FaPlaneArrival, FaPlane } from "react-icons/fa";
import { MdAirlineSeatReclineNormal } from "react-icons/md";
import { NavLink } from "react-router-dom";
import PropTypes from 'prop-types';

const FlightCard = (props) => {
  // Validate required props
  if (!props || !props.Flight_Name || !props.From_City || !props.To_City) {
    return <div className="p-4 text-center text-red-600">Invalid flight data</div>;
  }

  // Format time to HH:mm
  const formatTime = (time) => {
    if (time === null || time === undefined || isNaN(time)) return "00";
    return time.toString().padStart(2, "0");
  };

  // Safe price formatting
  const formatPrice = (price) => {
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) return "N/A";
    return numPrice.toLocaleString("en-IN");
  };

  const stops = props.flight_segments?.length || 0;
  const stopLabel = stops === 0 ? "Non-stop" : `${stops} Stop${stops > 1 ? "s" : ""}`;
  const seatsAvailable = props.seatsAvailable || 0;

  return (
    <div className="p-4">
      <div className="bg-white rounded-2xl shadow-md hover:shadow-lg p-6 flex flex-col gap-6 transition" role="article" aria-label={`Flight ${props.Flight_Name} from ${props.From_City} to ${props.To_City}`}>
        {/* Row 1: Airline + Class */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold">{props.Flight_Name}</h3>
            <span className="text-sm text-gray-500">
              ({props.Flight_Number || "N/A"})
            </span>
          </div>
          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
            {props.Flight_Class || "N/A"}
          </span>
        </div>

        {/* Row 2: Times + Duration */}
        <div className="flex justify-between items-center">
          {/* Departure */}
          <div className="text-left">
            <p className="text-xl font-bold" aria-label="Departure time">{formatTime(props.Dep_HH)}:{formatTime(props.Dep_MM)}</p>
            <p className="flex items-center text-gray-600 text-sm gap-1">
              {props.From_City || "Unknown"}
            </p>
          </div>

          {/* Duration */}
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">{formatTime(props.Duration_HH)}h {formatTime(props.Duration_MM)}m</p>
            <div className="w-20 h-0.5 bg-gray-300 mx-auto my-1" aria-hidden="true"></div>
            <p className="text-sm font-medium text-gray-600">{stopLabel}</p>
          </div>

          {/* Arrival */}
          <div className="text-right">
            <p className="text-xl font-bold" aria-label="Arrival time">{formatTime(props.Arrival_HH)}:{formatTime(props.Arrival_MM)}</p>
            <p className="flex items-center justify-end text-gray-600 text-sm gap-1">
              {props.To_City || "Unknown"}
            </p>
          </div>
        </div>

        {/* Row 3: Seats + Price + Button */}
        <div className="flex justify-between items-center">
          {/* Seats */}
          <div className="flex items-center gap-2 text-gray-500 text-sm" title={`${seatsAvailable} seats available`}>
            <MdAirlineSeatReclineNormal className="text-gray-400" aria-hidden="true" />
            <span>{seatsAvailable} seats left</span>
          </div>

          {/* Price + Button */}
          <div className="flex items-center gap-4">
            <p className="text-lg font-bold text-purple-600" aria-label={`Price ${formatPrice(props.Adult_Fare_Total)} INR`}>
              ₹{formatPrice(props.Adult_Fare_Total)}
            </p>
            <NavLink to='/booking' state={{flight:props}} aria-label={`Book flight ${props.Flight_Name}`}>
              <button className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-5 py-2 rounded-full font-semibold hover:scale-105 hover:shadow-md transition" aria-label="Proceed to booking">
                Book
              </button>
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightCard;

FlightCard.propTypes = {
  Flight_Name: PropTypes.string.isRequired,
  Flight_Number: PropTypes.string,
  Flight_Class: PropTypes.string,
  Dep_HH: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  Dep_MM: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  From_City: PropTypes.string.isRequired,
  To_City: PropTypes.string.isRequired,
  Arrival_HH: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  Arrival_MM: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  Duration_HH: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  Duration_MM: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  Adult_Fare_Total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  flight_segments: PropTypes.array,
  seatsAvailable: PropTypes.number
};
