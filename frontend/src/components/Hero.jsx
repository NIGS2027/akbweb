import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaMapMarkerAlt,
  FaPlaneDeparture,
  FaExchangeAlt,
  FaCalendarAlt,
  FaUsers,
} from "react-icons/fa";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
const REQUEST_TIMEOUT = 10000;
const TRIP_TYPES = { ONE_WAY: "oneway", ROUND: "round" };

const formatLocalDate = (date) => {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseDateString = (dateStr) => {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
};

const Hero = () => {
  const navigate = useNavigate();
  const [tripType, setTripType] = useState(TRIP_TYPES.ONE_WAY);
  const [availableDates, setAvailableDates] = useState([]);
  const [isLoadingDates, setIsLoadingDates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [allCities, setAllCities] = useState([]);
  const [searchType, setSearchType] = useState("");
  const [searchData, setSearchData] = useState([]);

  const [flightDetails, setFlightDetails] = useState({
    classType: "",
    departureCity: "",
    arrivalCity: "",
    departureDate: "",
    returnDate: "",
    passengers: 1,
  });

  const departureDropdownRef = useRef(null);
  const arrivalDropdownRef = useRef(null);

  // Fetch available dates
  useEffect(() => {
    const { departureCity, arrivalCity } = flightDetails;
    if (!departureCity || !arrivalCity) return;

    setIsLoadingDates(true);
    fetchWithTimeout(
      `${BACKEND_URL}/api/v1/user/flight-availability?from=${departureCity}&to=${arrivalCity}`
    )
      .then((data) => {
        const dates = Array.isArray(data?.availableDates)
          ? data.availableDates.map((dateStr) => new Date(dateStr))
          : [];
        setAvailableDates(dates);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Error fetching available dates:", err);
          toast.error("Could not load available dates");
        }
        setAvailableDates([]);
      })
      .finally(() => setIsLoadingDates(false));
  }, [flightDetails.departureCity, flightDetails.arrivalCity]);

  // Fetch all cities
  useEffect(() => {
    setLoadingCities(true);
    fetchWithTimeout(`${BACKEND_URL}/api/v1/user/search-city`)
      .then((data) => {
        const cities = data?.cities || [];
        setAllCities(cities);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Error fetching cities:", err);
          toast.error("Error loading cities");
        }
        setAllCities([]);
      })
      .finally(() => setLoadingCities(false));
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        (departureDropdownRef.current && departureDropdownRef.current.contains(e.target)) ||
        (arrivalDropdownRef.current && arrivalDropdownRef.current.contains(e.target))
      ) {
        return;
      }
      setSearchData([]);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const changeHandler = useCallback((e) => {
    const { name, value } = e.target;
    setFlightDetails((prev) => ({ ...prev, [name]: value }));
    setSearchType(name);

    if (!value.trim()) {
      setSearchData([]);
      return;
    }

    const filtered = allCities.filter((city) =>
      city.cityName.toLowerCase().includes(value.toLowerCase())
    );

    setSearchData(
      filtered.length > 0 ? filtered : [{ cityName: "No results found" }]
    );
  }, [allCities]);

  const swapLocations = useCallback(() => {
    setFlightDetails((prev) => ({
      ...prev,
      departureCity: prev.arrivalCity,
      arrivalCity: prev.departureCity,
    }));
  }, []);

  const handleSelectCity = useCallback((cityName) => {
    if (cityName === "No results found") return;
    setFlightDetails((prev) => ({ ...prev, [searchType]: cityName }));
    setSearchData([]);
  }, [searchType]);

  const isFormValid = useMemo(() => {
    return (
      flightDetails.departureCity &&
      flightDetails.arrivalCity &&
      flightDetails.departureDate &&
      flightDetails.departureCity !== flightDetails.arrivalCity
    );
  }, [flightDetails]);

  const handleSearch = () => {
    if (!flightDetails.departureCity) {
      toast.warning("Please select a departure city");
      return;
    }
    if (!flightDetails.arrivalCity) {
      toast.warning("Please select an arrival city");
      return;
    }
    if (!flightDetails.departureDate) {
      toast.warning("Please select a departure date");
      return;
    }
    if (flightDetails.departureCity === flightDetails.arrivalCity) {
      toast.warning("Departure and arrival cities must be different");
      return;
    }

    navigate(
      `/flight-search-result?from=${flightDetails.departureCity}&to=${flightDetails.arrivalCity}&date=${flightDetails.departureDate}`
    );
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex flex-col items-center bg-gradient-to-b from-[#0B3A67] to-[#124D88] justify-center relative pt-20 pb-16">
      <div className="relative z-10 container mx-auto px-6 text-center">
        {/* Header */}
        <div className="max-w-4xl mx-auto mb-12">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
            Find Your Perfect
            <span className="block bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
              Flight Deal
            </span>
          </h1>
          <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto">
            Search hundreds of travel sites at once to find the best flight
            prices. Your adventure starts with a single click.
          </p>
        </div>

        {/* Search Box */}
        <div className="bg-white shadow-2xl rounded-2xl p-6 w-full max-w-6xl mx-auto">
          {/* Trip Type */}
          <div className="flex gap-3 mb-6">
            {Object.entries(TRIP_TYPES).map(([key, value]) => (
              <button
                key={value}
                onClick={() => setTripType(value)}
                className={`px-5 py-2 rounded-lg font-medium transition-all ${
                  tripType === value
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {key === "ONE_WAY" ? "One Way" : "Round Trip"}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            {/* from */}
            <div className="col-span-2 bg-gray-50 p-4 rounded-xl relative" ref={departureDropdownRef}>
              <label className="text-xs font-medium text-gray-500 flex items-center gap-2">
                <FaMapMarkerAlt /> From
              </label>
              <input
                type="text"
                name="departureCity"
                value={flightDetails.departureCity}
                onChange={changeHandler}
                placeholder="Select location"
                className="w-full bg-transparent outline-none mt-1 text-gray-800"
                autoComplete="off"
              />
              {searchType === "departureCity" && searchData.length > 0 && (
                <ul className="absolute left-0 right-0 bg-white border rounded-lg shadow-lg mt-1 max-h-40 overflow-y-auto z-20">
                  {searchData.map((city, idx) => (
                    <li
                      key={idx}
                      onMouseDown={() => handleSelectCity(city.cityName)}
                      className={`px-4 py-2 cursor-pointer ${
                        city.cityName === "No results found"
                          ? "text-gray-400 cursor-default"
                          : "hover:bg-indigo-100"
                      }`}
                    >
                      {city.cityName}
                    </li>
                  ))}
                </ul>
              )}
              <button
                onClick={swapLocations}
                className="absolute -right-5 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow-md hover:scale-110 transition"
                title="Swap locations"
              >
                <FaExchangeAlt />
              </button>
            </div>
            {/* to */}
            <div className="col-span-2 bg-gray-50 p-4 rounded-xl relative" ref={arrivalDropdownRef}>
              <label className="text-xs font-medium text-gray-500 flex items-center gap-2">
                <FaPlaneDeparture /> To
              </label>
              <input
                type="text"
                name="arrivalCity"
                value={flightDetails.arrivalCity}
                onChange={changeHandler}
                placeholder="Select location"
                className="w-full bg-transparent outline-none mt-1 text-gray-800"
                autoComplete="off"
              />
              {searchType === "arrivalCity" && searchData.length > 0 && (
                <ul className="absolute left-0 right-0 bg-white border rounded-lg shadow-lg mt-1 max-h-40 overflow-y-auto z-20">
                  {searchData.map((city, idx) => (
                    <li
                      key={idx}
                      onMouseDown={() => handleSelectCity(city.cityName)}
                      className={`px-4 py-2 cursor-pointer ${
                        city.cityName === "No results found"
                          ? "text-gray-400 cursor-default"
                          : "hover:bg-indigo-100"
                      }`}
                    >
                      {city.cityName}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {/* Class */}
            <div className="col-span-2 bg-gray-50 p-3 rounded-xl">
              <select
                name="classType"
                value={flightDetails.classType}
                onChange={changeHandler}
                className="w-full bg-transparent outline-none mt-1"
              >
                <option value="">Select Class</option>
                <option value="Economy">Economy</option>
                <option value="Business">Business</option>
                <option value="First">First</option>
              </select>
            </div>
            {/* Departure Date */}
            <div className="bg-gray-50 p-4 rounded-xl">
              <label className="text-xs font-medium text-gray-500 flex items-center gap-2">
                <FaCalendarAlt /> Departure
              </label>
              <DatePicker
                selected={parseDateString(flightDetails.departureDate)}
                onChange={(date) => {
                  setFlightDetails((prev) => ({
                    ...prev,
                    departureDate: formatLocalDate(date),
                    returnDate: "",
                  }));
                }}
                includeDates={availableDates.length > 0 ? availableDates : undefined}
                minDate={new Date()}
                placeholderText={isLoadingDates ? "Loading..." : "Select date"}
                disabled={
                  isLoadingDates ||
                  !flightDetails.departureCity ||
                  !flightDetails.arrivalCity
                }
                className="w-full bg-transparent outline-none mt-1 text-gray-800"
                autoComplete="off"
              />
            </div>
            {/* Return Date */}
            {tripType === TRIP_TYPES.ROUND && (
              <div className="bg-gray-50 p-4 rounded-xl">
                <label className="text-xs font-medium text-gray-500 flex items-center gap-2">
                  <FaCalendarAlt /> Return
                </label>
                <DatePicker
                  selected={parseDateString(flightDetails.returnDate)}
                  onChange={(date) => {
                    setFlightDetails((prev) => ({
                      ...prev,
                      returnDate: formatLocalDate(date),
                    }));
                  }}
                  minDate={
                    flightDetails.departureDate
                      ? parseDateString(flightDetails.departureDate)
                      : new Date()
                  }
                  placeholderText="Select date"
                  disabled={!flightDetails.departureDate}
                  className="w-full bg-transparent outline-none mt-1 text-gray-800"
                  autoComplete="off"
                />
              </div>
            )}
            {/* Travelers */}
            <div className="relative bg-gray-50 p-4 rounded-xl">
              <label className="text-xs font-medium text-gray-500 flex items-center gap-2">
                <FaUsers /> Travelers
              </label>
              <input
                type="number"
                min={1}
                max={9}
                name="passengers"
                value={flightDetails.passengers}
                onChange={(e) => {
                  const value = Math.max(
                    1,
                    Math.min(9, parseInt(e.target.value) || 1)
                  );
                  setFlightDetails((prev) => ({ ...prev, passengers: value }));
                }}
                className="w-full bg-transparent outline-none mt-1"
              />
            </div>
            {/* Search Button */}
            <div className="col-span-full flex justify-center md:justify-end">
              <button
                onClick={handleSearch}
                disabled={
                  !isFormValid || loadingCities || isLoadingDates
                }
                className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all disabled:cursor-not-allowed"
              >
                Search Flight →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;