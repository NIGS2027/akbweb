import { useEffect, useState } from "react";
import { useParams, NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaExclamationCircle, FaRedoAlt } from "react-icons/fa";

const formatCurrency = (amount) => {
  const value = parseFloat(amount) || 0;
  return value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatTime = (time) => {
  if (time === null || time === undefined || isNaN(time)) return "00";
  return time.toString().padStart(2, "0");
};

const formatDateTime = (date, hh, mm) => {
  if (!date || hh === undefined || mm === undefined) return "N/A";
  try {
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return "N/A";
    return `${dateObj.toDateString()} at ${formatTime(hh)}:${formatTime(mm)}`;
  } catch {
    return "N/A";
  }
};

const DetailRow = ({ label, value }) => (
  <div className="flex justify-between py-1 border-b border-gray-100 last:border-b-0">
    <span className="text-gray-600 font-medium">{label}</span>
    <span className="text-gray-800 font-semibold">{value || "-"}</span>
  </div>
);

const FareBreakdownCard = ({ title, fareDetails }) => (
  <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
    <h3 className="text-lg font-bold text-gray-700 border-b pb-2 mb-3">{title} Fare</h3>
    <DetailRow label="Base Price" value={formatCurrency(fareDetails.Base)} />
    <DetailRow label="Ticket Tax" value={formatCurrency(fareDetails.Tax)} />
    <DetailRow label="GST" value={formatCurrency(fareDetails.GST)} />
    <DetailRow label="Service Charge" value={formatCurrency(fareDetails.Service)} />
    <DetailRow label="GST On Service" value={formatCurrency(fareDetails.GSTOnService)} />
    <div className="flex justify-between pt-3 mt-3 border-t border-gray-300">
      <span className="text-lg font-bold text-blue-600">Total</span>
      <span className="text-lg font-bold text-blue-600">
        {formatCurrency(fareDetails.Total)}
      </span>
    </div>
  </div>
);


// Calculate layover between segments
const calcLayover = (prevSeg, nextSeg) => {
  try {
    const arr = new Date(prevSeg.arr_date);
    arr.setHours(prevSeg.arr_hh, prevSeg.arr_mm, 0);
    const dep = new Date(nextSeg.dep_date);
    dep.setHours(nextSeg.dep_hh, nextSeg.dep_mm, 0);

    const diffMs = dep - arr;
    if (diffMs < 0) return "N/A";
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
    return `${hours}h ${minutes}m`;
  } catch {
    return "N/A";
  }
};

const ViewFlightDetails = () => {
  const { id } = useParams();
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate=useNavigate();

  const fetchFlightDetails = async () => {
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/get-flight/${id}`,
        { method: "GET", credentials: "include", signal: controller.signal }
      );
      const data = await res.json();
      if (data.success && data.flight) {
        setFlight(data.flight);
        toast.success("Flight details fetched successfully");
      } else {
        throw new Error(data.message || "Invalid response format");
      }
    } catch (err) {
      const errorMsg = err.message || "Error fetching flight details";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchFlightDetails();
  }, [id]);
  // Delete flight details
  const deleteFlightDetails=async ()=>{
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try{
      const res=await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/delete-flight-details`,{
        method:"PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        signal: controller.signal,
        body: JSON.stringify({
          ReferenceNum:flight.ReferenceNum
        })
      })
      const data=await res.json()
      if(data.success){
        toast.success(data.message || 'Flight deleted successfully')
        navigate('/all-listed-flights')
      }
      else{
        throw new Error(data.message || 'Unable to delete flight');
      }
    }catch (err) {
      const errorMsg = err.message || "Error deleting flight details";
      toast.error(errorMsg);
    }finally{
      clearTimeout(timeoutId);
    }
  }

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[80vh] text-gray-500 text-xl">
        Loading flight details...
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="text-center">
          <FaExclamationCircle className="text-red-500 text-4xl mx-auto mb-4" />
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button
            onClick={fetchFlightDetails}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center justify-center gap-2 mx-auto"
          >
            <FaRedoAlt /> Try Again
          </button>
        </div>
      </div>
    );

  if (!flight)
    return (
      <div className="text-center mt-10 p-6">
        <p className="text-2xl text-gray-600 font-semibold">
          Flight details not found for ID: {id}
        </p>
        <NavLink
          to="/admin-dashboard"
          className="mt-6 inline-block text-blue-600 hover:text-blue-800 underline"
        >
          Back to Flight List
        </NavLink>
      </div>
    );

  const fareDetailsAdult = {
    Base: flight.Adult_Fare,
    Tax: flight.Adult_Ticket_Tax,
    GST: flight.Adult_Fare_GST,
    Service: flight.Adult_Fare_Service_Charge,
    GSTOnService: flight.Adult_GST_OnService,
    Total: flight.Adult_Fare_Total,
  };
  const fareDetailsChild = {
    Base: flight.Children_Fare,
    Tax: flight.Children_Ticket_Tax,
    GST: flight.Children_Fare_GST,
    Service: flight.Children_Fare_Service_Charge,
    GSTOnService: flight.Children_GST_OnService,
    Total: flight.Children_Fare_Total,
  };
  const fareDetailsInfant = {
    Base: flight.Infants_Fare,
    Tax: flight.Infants_Ticket_Tax,
    GST: flight.Infants_Fare_GST,
    Service: flight.Infants_Fare_Service_Charge,
    GSTOnService: flight.Infants_GST_OnService,
    Total: flight.Infants_Fare_Total,
  };

  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="bg-white p-6 rounded-t-xl shadow-lg border-b-4 border-blue-500 mb-6">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-3xl font-extrabold text-gray-900">
              {flight.Flight_Name} ({flight.Airline_Code})
            </h1>
            <p className="text-lg font-medium text-gray-600">
              Ref No:{" "}
              <span className="text-blue-600 font-bold">
                {flight.ReferenceNum}
              </span>
            </p>
          </div>
          <p className="text-xl text-gray-700 font-semibold">
            {flight.From_City}{" "}
            <span className="mx-2 text-blue-500">→</span> {flight.To_City}
          </p>
          <p className="text-gray-600 mt-1">Total Duration: {formatTime(flight.Duration_HH)}h{" "}{formatTime(flight.Duration_MM)}m</p>
        </div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT SECTION */}
          <div className="lg:col-span-2 space-y-6">
            {/* ROUTE DETAILS */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
                Route Details
              </h2>

              {/* Departure */}
              <div className="p-4 mb-4 border-l-4 border-green-500 bg-green-50 rounded-md">
                <h3 className="text-lg font-bold text-green-700 mb-1">
                  Departure
                </h3>
                <DetailRow label="From City" value={flight.From_City} />
                <DetailRow
                  label="Date & Time"
                  value={formatDateTime(
                    flight.Dep_Date,
                    flight.Dep_HH,
                    flight.Dep_MM
                  )}
                />
                <DetailRow
                  label="Airport & Terminal"
                  value={flight.From_Terminal}
                />
              </div>

              {/* LAYOVER SEGMENTS */}
              {flight.flight_segments?.length > 0 &&
                flight.flight_segments.map((seg, i) => (
                  <div
                    key={`segment-${i}`}
                    className="p-4 mb-4 border-l-4 border-yellow-500 bg-yellow-50 rounded-md"
                  >
                    <h3 className="text-lg font-bold text-yellow-700 mb-1">
                      Layover {i + 1} - {seg.from_city} to {seg.to_city}, Duration: {formatTime(seg.Duration_HH)}h {formatTime(seg.Duration_MM)}m
                    </h3>
                    <DetailRow
                      label="Stop At"
                      value={seg.to_city}
                    />
                    <DetailRow
                      label="Landing Time"
                      value={formatDateTime(seg.dep_date, seg.dep_hh, seg.dep_mm)}
                    />
                    <DetailRow label="Layover time" value={`${formatTime(seg.Layover_HH)}h ${formatTime(seg.Layover_MM)}m`}/>
                    <DetailRow
                      label="Airport & Terminal"
                      value={seg.terminal_from}
                    />
                  </div>
                ))}

              {/* Arrival */}
              <div className="p-4 border-l-4 border-red-500 bg-red-50 rounded-md">
                <h3 className="text-lg font-bold text-red-700 mb-1">
                  Arrival
                </h3>
                <DetailRow label="To City" value={flight.To_City} />
                <DetailRow
                  label="Date & Time"
                  value={formatDateTime(
                    flight.Arrival_Date,
                    flight.Arrival_HH,
                    flight.Arrival_MM
                  )}
                />
                <DetailRow
                  label="Airport & Terminal"
                  value={flight.To_Terminal}
                />
              </div>
            </div>

            {/* FARE DETAILS */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
                Fare Breakdown
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FareBreakdownCard title="Adult" fareDetails={fareDetailsAdult} />
                <FareBreakdownCard title="Child" fareDetails={fareDetailsChild} />
                <FareBreakdownCard title="Infant" fareDetails={fareDetailsInfant} />
              </div>
            </div>
          </div>

          {/* RIGHT SECTION */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
                General Flight Info
              </h2>
              <div className="space-y-1">
                <DetailRow label="Flight Number" value={flight.Flight_Number} />
                <DetailRow label="Ticket Number" value={flight.Tik_Number} />
                <DetailRow label="Airline PNR" value={flight.Air_PNR} />
                <DetailRow label="Class Type" value={flight.Flight_Class} />
                <DetailRow label="Trip Type" value={flight.Trip_Type} />
                <DetailRow
                  label="Booking Date"
                  value={(() => {
                    try {
                      const date = new Date(flight.Booking_Date);
                      return isNaN(date.getTime()) ? "N/A" : date.toDateString();
                    } catch {
                      return "N/A";
                    }
                  })()}
                />
                <DetailRow
                  label="Airline Request #"
                  value={flight.AirLines_RequestNum}
                />
                <DetailRow label="Flight Type" value={flight.Flight_Type} />
                <DetailRow label="Student Discount" value={flight.Chk_Student} />
                <DetailRow
                  label="Outbound Flight #"
                  value={flight.Flight_Number_Outbond}
                />
                <DetailRow
                  label="Checked Baggage"
                  value={flight.Checked_In_Baggage}
                />
                <DetailRow label="Cabin Baggage" value={flight.Cabin_Baggage} />
                <DetailRow label="Seat Number" value={flight.Seat_Number} />
                <DetailRow label="Class Number" value={flight.Class_Number} />
                <DetailRow label="Refund Status" value={flight.Refund_Status} />
              </div>
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex gap-4 mt-8">
          <NavLink
            to="/all-listed-flights"
            className="inline-flex items-center px-6 py-3 text-base font-medium text-white bg-gray-600 rounded-lg hover:bg-gray-700 transition"
          >
            &larr; Back to Flight List
          </NavLink>
          <NavLink
            to={`/edit-flight-details/${flight.id}`}
            className="inline-flex items-center px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
          >
            Edit Flight Details
          </NavLink>
          <button onClick={deleteFlightDetails} className="inline-flex items-center px-6 py-3 text-base font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition">
            Delete Flight
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewFlightDetails;