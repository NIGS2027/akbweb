import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { toast } from 'react-toastify'

const AllFlightList = () => {
    const [allAddFlight, setAllAddFlight] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // --- Data Fetching Logic
    const fetchAllAddFlights = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout
            
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/get-all-flights`, {
                method: 'GET',
                credentials: 'include',
                signal: controller.signal
            });
            clearTimeout(timeout);
            
            const data = await response.json();
            
            if (response.ok && data.success) {
                setAllAddFlight(Array.isArray(data.flights) ? data.flights : []);
                setError(null);
            } else {
                const errorMsg = data.message || 'Failed to fetch flights';
                setError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (error) {
            const errorMsg = error.name === 'AbortError' 
                ? 'Request timeout - server took too long to respond'
                : error.message || 'Error connecting to the server';
            console.error('Error fetching flights:', error);
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllAddFlights(); 
    }, []);
    // --- End of Data Fetching Logic ---

    // Format time to HH:mm
    const formatTime = (time) => {
      if (time === null || time === undefined || isNaN(time)) return "00";
      return time.toString().padStart(2, "0");
    };

    // Columns defined explicitly to ensure the order and content is right
    const tableHeaders = [
        "Logo", "Airline", "From → To", "Departure", "Arrival", 
        "Stops", "Booking Status", "Total Fare", "Total Duration", "Reference", "Action"
    ];

    return (
        <div className='p-6 bg-white min-h-screen'>
          <h2 className='mb-4 text-2xl font-bold text-gray-800'>Available Flights</h2>

          {/* Error Banner */}
          {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  ⚠️ {error}
              </div>
          )}

          {/* Loading State */}
          {loading ? (
              <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                      <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                      <p className="mt-3 text-gray-600 font-medium">Loading flights...</p>
                  </div>
              </div>
          ) : (
          <>
          {/* Table Container - Added overflow-x-auto for responsiveness */}
          <div className="overflow-x-auto border border-gray-300 rounded-sm shadow-md">
            <table className='min-w-full text-center align-middle border-collapse table-auto'>
              <thead className='bg-[#f8f9fa] text-gray-700 uppercase text-sm'>
                <tr>
                  {tableHeaders.map((header) => (
                    <th key={header} className="px-4 py-3 font-semibold border-b border-gray-300 whitespace-nowrap" >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allAddFlight.length > 0 ? (
                  allAddFlight.map((flight) => (
                    <tr key={flight.id} className="hover:bg-gray-50 border-b border-gray-200">
                      {/* Logo */}
                      <td className="px-4 py-2 text-sm">
                        {/* Use the logo if available, else show a placeholder/dash */}
                        {flight.Airline_Logo && flight.Airline_Logo !== '-' ? (
                          <img 
                              src={flight.Airline_Logo} 
                              alt={flight.Flight_Name} 
                              className="w-8 h-8 object-contain mx-auto" // Adjusted size to match screenshot
                          />
                        ) : (
                          <span className='text-xl font-bold text-gray-500'>-</span>
                        )}
                      </td>
                      {/* Airline */}
                      <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                        {flight.Flight_Name || '-'}
                      </td>
                      {/* From -> To */}
                      <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                        <span className="font-medium">{flight.From_City}</span>
                        <span className="mx-1 text-gray-500">→</span>
                        <span className="font-medium">{flight.To_City}</span>
                      </td>
                      {/* Departure */}
                      <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                        {flight.Dep_Date ? new Date(flight.Dep_Date).toLocaleDateString('en-GB') : '-'},{""}{formatTime(flight.Dep_HH)}:{formatTime(flight.Dep_MM)}
                      </td>
                      {/* Arrival */}
                      <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                        {flight.Arrival_Date ? new Date(flight.Arrival_Date).toLocaleDateString('en-GB') : '-'},{""}{formatTime(flight.Arrival_HH)}:{formatTime(flight.Arrival_MM)}
                      </td>
                      {/* Stops */}
                      <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                        {flight.stops || 'Non-stop'} 
                      </td>
                      {/* Layovers */}
                      <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                        {flight.Booking_Status}
                      </td>
                      {/* Total Fare */}
                      <td className="px-4 py-2 text-sm font-semibold text-gray-800 whitespace-nowrap">
                        {flight.Adult_Fare_Total ? `₹ ${parseFloat(flight.Adult_Fare_Total).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₹ 0.00'}
                      </td>
                      {/* Total Duration */}
                      <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                        {formatTime(flight.Duration_HH) || '-'}h {formatTime(flight.Duration_MM) || '-'}m
                      </td>
                      {/* Reference */}
                      <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                        {flight.ReferenceNum || '-'}
                      </td>
                      {/* Action - The blue 'View' button */}
                      <td className="px-4 py-2">
                        <NavLink to={`/flight-details/${flight.id}`}>
                        <button className="px-3 py-1 text-xs font-semibold text-white bg-blue-500 rounded-sm hover:bg-blue-600 transition duration-150 ease-in-out">
                            View
                        </button>
                        </NavLink>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={tableHeaders.length} className="py-8 text-lg text-gray-500">
                      No flights available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </>
          )}
          
          {/* --- Separator and Back Button --- */}
          <div className="mt-6">
            <NavLink to="/admin-dashboard"
                className='inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gray-600 border border-gray-600 rounded-md shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition duration-150 ease-in-out'>
                &larr; Back to Dashboard
            </NavLink>
          </div>
        </div>
    );
};

export default AllFlightList
