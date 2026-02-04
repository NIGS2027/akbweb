import { useLocation, NavLink } from "react-router-dom";
import FlightCard from "../components/FlightCard";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const FlightSearchResult = () => {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const from = params.get("from");
  const to = params.get("to");
  const date = params.get("date");
  const [flightData, setFlightData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch flight data from backend
  useEffect(() => {
    const fetchFlightData = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/v1/user/search-flights?from=${from}&to=${to}&date=${date}`
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        if (data.success) {
          setFlightData(data.flights);
        } else {
          setFlightData([]);
          toast.error(data.message || "No Flight Available on this route");
        }
      } catch (error) {
        console.error("Error fetching flight data:", error);
        toast.error("Error fetching flight data");
        setFlightData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFlightData();
  }, [from, to, date]);

  return (
    <div className="grid grid-cols-1 bg-gray-50 min-h-screen">
      {loading ? (
        <div className="flex items-center justify-center">
          <p className="text-center text-gray-600">Loading flights...</p>
        </div>
      ) : flightData.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No flights found</p>
      ) : (
        flightData.map((flight) => <FlightCard key={flight.id || flight._id} {...flight} />)
      )}

      {/* Back Button */}
      <div className="mt-6 mx-6 mb-6">
        <NavLink
          to="/"
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gray-600 border border-gray-600 rounded-md shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition duration-150 ease-in-out"
        >
          &larr; Back to Home
        </NavLink>
      </div>
    </div>
  );
};

export default FlightSearchResult;
