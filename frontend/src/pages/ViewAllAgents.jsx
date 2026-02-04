import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom';
import { FaExclamationCircle, FaRedoAlt } from 'react-icons/fa';

const ViewAllAgents = () => {
    const tableHeaders = [
    'Agent Name', 'Agency', 'Email', 'Phone Number', 'Total Bookings', 'Pending Booking' ,'Actions'
    ]
    const [allAgents,setAllAgents]=useState([]);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState(null);
    // fetch all agents from backend
    const fetchAllAgents=async()=>{
        setLoading(true);
        setError(null);
        const controller=new AbortController();
        const timeoutId=setTimeout(()=>controller.abort(),10000);
        try{
            const response=await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/user/all-users-with-bookings`,{
                method:'GET',
                credentials:'include',
                signal:controller.signal,
            });
            const data=await response.json();
            if(data.success && Array.isArray(data.users)){
                setAllAgents(data.users);
            }else{
                throw new Error('Invalid response format');
            }
        }catch(error){
            setError(error.message||'Failed to fetch agents. Please try again.');
        }finally{
            clearTimeout(timeoutId);
            setLoading(false);
        }
    };
    useEffect(()=>{
        fetchAllAgents();
    },[]);
    // Show loading state before accessing agents
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-600 text-lg">Loading agents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <FaExclamationCircle className="text-red-500 text-4xl mx-auto mb-4" />
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button
            onClick={fetchAllAgents}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center justify-center gap-2 mx-auto"
          >
            <FaRedoAlt /> Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!allAgents || allAgents.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-600 text-lg">No agents found.</p>
      </div>
    );
  }
  return (
    <div className='p-6 bg-white min-h-screen'>
      <h2 className='mb-4 text-2xl font-bold text-gray-800'>All Agents</h2>
      <div className="overflow-x-auto border border-gray-300 rounded-sm shadow-md">
        {/* Table Container - Added overflow-x-auto for responsiveness */}
        <table className='min-w-full text-center align-middle border-collapse table-auto' role="table" aria-label="Agents List">
            <thead className='bg-[#f8f9fa] text-gray-700 uppercase text-sm'>
                <tr>
                    {tableHeaders.map((header) => (
                    <th key={header} className="px-4 py-3 font-semibold border-b border-gray-300 whitespace-nowrap" scope="col">
                        {header}
                    </th>
                    ))}
                </tr>
            </thead>
            <tbody>
            {allAgents.length > 0 ? (
                allAgents.map((agent) => (
                <tr key={agent.id} className="hover:bg-gray-50 border-b border-gray-200">
                    {/* agent name */}
                    <td className='px-4 py-2 text-sm text-gray-700 whitespace-nowrap'>{agent.fullName || '-'}</td>
                    {/* agency name */}
                    <td className='px-4 py-2 text-sm text-gray-700 whitespace-nowrap'>{agent.agencyName || '-'}</td>
                    {/* email */}
                    <td className='px-4 py-2 text-sm text-gray-700 whitespace-nowrap'>{agent.email || '-'}</td>
                    {/* phone number */}
                    <td className='px-4 py-2 text-sm text-gray-700 whitespace-nowrap'>{agent.phoneNumber || '-'}</td>
                    {/* total bookings */}
                    <td className='px-4 py-2 text-sm text-gray-700 whitespace-nowrap'>{agent.booking ? agent.booking.length : 0}</td>
                    {/* pending bookings */}
                    <td className='px-4 py-2 text-sm text-gray-700 whitespace-nowrap'>
                      {agent.booking ? agent.booking.filter(b => b.status === 'PENDING').length : 0}
                    </td>
                    {/* actions */}
                    <td className='px-4 py-2 text-sm text-gray-700 whitespace-nowrap'>
                      <NavLink to={`/booking-details/${agent.id}`} className="text-blue-600 hover:underline">
                        View Bookings
                      </NavLink>
                    </td>
                </tr>
                ))
            ) : (
                <tr>
                    <td colSpan={tableHeaders.length} className="px-4 py-2 text-sm text-gray-700">
                    No agents found.
                    </td>
                </tr>
            )}
            </tbody>
        </table>
      </div>
    </div>
  )
}

export default ViewAllAgents
