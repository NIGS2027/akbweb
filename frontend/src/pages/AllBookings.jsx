import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify';
import { NavLink } from 'react-router-dom';

const AllBookings = () => {
    const [allBookings, setAllBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const tableHeaders = [
        'Reference', 'Agency Name', 'Passenger Name', 'Airline', 'From → To', 'Departure', 'Arrival', 'Price', 'Confirmation', 'Actions'
    ]
    
    // fetch all bookings from backend
    const fetchAllBookings = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout
            
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/booking/all-bookings`, {  
                method: 'GET',
                credentials: 'include',
                signal: controller.signal
            });
            clearTimeout(timeout);
            
            const data = await response.json();
            if (response.ok && data.success) {
                setAllBookings(Array.isArray(data.bookings) ? data.bookings : []);
                setError(null);
            }
            else {
                const errorMsg = data.message || 'Failed to fetch bookings';
                setError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (error) {
            const errorMsg = error.name === 'AbortError' 
                ? 'Request timeout - server took too long to respond'
                : error.message || 'Error connecting to the server';
            console.error('Error fetching bookings:', error);
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };
    
    useEffect(() => {
        fetchAllBookings();
    }, []);            

  return (
    <div className='p-6 bg-white min-h-screen'>
        <h2 className='mb-4 text-2xl font-bold text-gray-800'>All Bookings</h2>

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
                    <p className="mt-3 text-gray-600 font-medium">Loading bookings...</p>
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
            {allBookings.length > 0 ? (
                allBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50 border-b border-gray-200">
                    {/* referecne number */}
                    <td className="px-4 py-2 text-sm">
                    {booking.bookingReference || '-'}
                    </td>
                    {/* Agency Name */}
                    <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                    {'-'}
                    </td>
                    {/* Passenger Name */}
                    <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                    {booking.fullName || '-'}
                    </td>
                    {/* Airline Name */}
                    <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                    {booking.airline || '-'}
                    </td>
                    {/* From -> To */}
                    <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                    <span className="font-medium">{booking.departureCity}</span>
                    <span className="mx-1 text-gray-500">→</span>
                    <span className="font-medium">{booking.arrivalCity}</span>
                    </td>
                    {/* Departure */}
                    <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                    {booking.departureTime ? new Date(booking.departureTime).toLocaleDateString('eng-in') : '-'}
                    </td>
                    {/* Arrival */}
                    <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                    {booking.arrivalTime ? new Date(booking.arrivalTime).toLocaleDateString('eng-in') : '-'}
                    </td>
                    {/* Total Fare */}
                    <td className="px-4 py-2 text-sm font-semibold text-gray-800 whitespace-nowrap">
                    {booking.price ? `₹ ${parseFloat(booking.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₹ 0.00'}
                    </td>
                    {/* confirmation */}
                    <td className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                    {booking.status || '-'}
                    </td>
                    {/* Action - The blue 'View' button */}
                    <td className="px-4 py-2">
                    <NavLink to={`/user-booking-details/${booking.id}`}>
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
                    No bookings available.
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
  )
}

export default AllBookings
