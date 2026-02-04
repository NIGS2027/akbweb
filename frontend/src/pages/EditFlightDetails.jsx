import React, { useState, useEffect } from "react";
import { useParams, NavLink } from "react-router-dom";
import { toast } from "react-toastify";

// Reusable InputField
const InputField = ({ label, type = "text", name, value, onChange, required, disabled, readOnly }) => (
  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
    <label className="font-medium mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value || ""}
      onChange={onChange}
      required={required}
      disabled={disabled}
      className={`w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 ${
        disabled ? "bg-gray-100 cursor-not-allowed" : ""
      }`}
      readOnly={readOnly}
    />
  </div>
);

// Reusable SelectField
const SelectField = ({ label, name, options, value, onChange, required }) => (
  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
    <label className="font-medium mb-1">{label}</label>
    <select
      name={name}
      value={value || ""}
      onChange={onChange}
      required={required}
      className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400"
    >
      {options.map((opt, i) => (
        <option key={i} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

const EditFlightDetails = () => {
  const { id } = useParams();
  const [flightDetails, setFlightDetails] = useState(null);
  const [allCities, setAllCities] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [segments, setSegments] = useState([]);
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
  const [fare, setFare] = useState({
      adult: { fare: 0, tax: 0, gst: 0, service: 0, gstService: 0, total: 0 },
      children: { fare: 0, tax: 0, gst: 0, service: 0, gstService: 0, total: 0 },
      infants: { fare: 0, tax: 0, gst: 0, service: 0, gstService: 0, total: 0 },
    });

  // Fetch flight details
  const fetchFlightDetails = async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/get-flight/${id}`,
        { method: "GET",
          credentials: "include",
          signal: controller.signal }
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch flight: ${response.statusText}`);
      }
      
      const data = await response.json();
      if (data.success) {
        setFlightDetails(data.flight);
        setFare({
          adult: {
            fare: data.flight.Adult_Fare || 0,
            tax: data.flight.Adult_Ticket_Tax || 0,
            gst: data.flight.Adult_Fare_GST || 0,
            service: data.flight.Adult_Fare_Service_Charge || 0,
            gstService: data.flight.Adult_GST_OnService || 0,  
            total: data.flight.Adult_Fare_Total || 0,
          },
          children: {
            fare: data.flight.Children_Fare || 0,
            tax: data.flight.Children_Ticket_Tax || 0,
            gst: data.flight.Children_Fare_GST || 0,  
            service: data.flight.Children_Fare_Service_Charge || 0,
            gstService: data.flight.Children_GST_OnService || 0,
            total: data.flight.Children_Fare_Total || 0,
          },
          infants: {
            fare: data.flight.Infants_Fare || 0,
            tax: data.flight.Infants_Ticket_Tax || 0,
            gst: data.flight.Infants_Fare_GST || 0,
            service: data.flight.Infants_Fare_Service_Charge || 0,
            gstService: data.flight.Infants_GST_OnService || 0,
            total: data.flight.Infants_Fare_Total || 0,
          },
        });
      } else {
        throw new Error("Failed to fetch flight details");
      }
      
      const segRes = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/get-segments/${data.flight.ReferenceNum}`,
        { credentials: "include", signal: controller.signal }
      );
      
      const segData = await segRes.json();
      if (segData.success && Array.isArray(segData.segments)) {
          const formattedSegments = segData.segments.map((seg) => ({
            id: seg.id,
            fromCity: seg.from_city || "",
            toCity: seg.to_city || "",
            depDate: seg.dep_date ? seg.dep_date.split("T")[0] : "",
            depHH: seg.dep_hh || 0,
            depMM: seg.dep_mm || 0,
            arrDate: seg.arr_date ? seg.arr_date.split("T")[0] : "",
            arrHH: seg.arr_hh || 0,
            arrMM: seg.arr_mm || 0,
            Duration_HH: seg.Duration_HH || 0,
            Duration_MM: seg.Duration_MM || 0,
            Layover_HH: seg.Layover_HH || 0,
            Layover_MM: seg.Layover_MM || 0,
            fromTerm: seg.terminal_from || "",
            toTerm: seg.terminal_to || "",
            airlineCode: seg.airline_code || "",
            flightNumber: seg.flight_number || "",
          }));
          setSegments(formattedSegments);
      }
      setError(null);
    } catch (err) {
      console.error("Error fetching flight details:", err);
      setError(err.name === 'AbortError' ? 'Request timeout. Please refresh and try again.' : err.message);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  // Fetch cities + airlines
  const fetchDropdowns = async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    
    try {
      const [citiesRes, airlinesRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/user/search-city`, { signal: controller.signal }),
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/get-airline-names`, {
          credentials: "include",
          signal: controller.signal
        }),
      ]);

      if (!citiesRes.ok || !airlinesRes.ok) {
        throw new Error("Failed to fetch dropdown data");
      }

      const citiesData = await citiesRes.json();
      const airlineData = await airlinesRes.json();

      setAllCities(
        (citiesData.cities || []).map((c) => ({ value: c.cityName, label: c.cityName }))
      );

      if (airlineData.success) {
        setAirlines(
          airlineData.airlines.map((a) => ({
            value: a.Airline_Name,
            label: a.Airline_Name,
            code: a.Airline_Code,
          }))
        );
      }
    } catch (err) {
      console.error("Error fetching dropdown data:", err);
      setError(err.name === 'AbortError' ? 'Request timeout. Please refresh and try again.' : 'Failed to load dropdown data');
    } finally {
      clearTimeout(timeout);
    }
  };

  useEffect(() => {
    fetchDropdowns();
    fetchFlightDetails();
  }, []);

  // Handle changes in flight details form
  const handleFlightDetailsChanges = (e) => {
    setFlightDetails({ ...flightDetails, [e.target.name]: e.target.value });
    if(e.target.name==="Flight_Name"){
      const selectedAirline=airlines.find((airline)=>airline.value===e.target.value);
      if(selectedAirline){
        setFlightDetails((prev)=>({
          ...prev,
          Airline_Code: selectedAirline.code
        }));
      }
    }
  };

  // Format time to HH:mm
  const formatTime = (time) => {
    if (time === null || time === undefined || isNaN(time)) return "00";
    return time.toString().padStart(2, "0");
  };

  const handleFareChange = (group, field, value) => {
    setFare((prev) => {
      const updatedGroup = {
        ...prev[group],
        [field]: Number(value) || 0,
      };

      const total =
        Number(updatedGroup.fare) +
        Number(updatedGroup.tax) +
        Number(updatedGroup.gst) +
        Number(updatedGroup.service) +
        Number(updatedGroup.gstService);

      return {
        ...prev,
        [group]: { ...updatedGroup, total },
      };
    });
  };

  const addSegment = () => {
    setSegments((prev) => [...prev, { id: Date.now() }]);
  };

  const removeSegment = (id) => {
    setSegments((prev) => prev.filter((seg) => seg.id !== id));
  };
  const handleSegmentChange = (id, field, value) => {
    setSegments((prev) =>
      prev.map((seg) =>
        seg.id === id ? { ...seg, [field]: value } : seg
      )
    );
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    
    try {
      // Validate required flight details
      if (!flightDetails.From_City || !flightDetails.To_City) {
        throw new Error('Please select departure and arrival cities');
      }
      if (!flightDetails.Dep_Date || !flightDetails.Arrival_Date) {
        throw new Error('Please select departure and arrival dates');
      }
      if (flightDetails.Adult < 1) {
        throw new Error('At least one adult passenger is required');
      }

      // Validate segments if any exist
      if (segments.length > 0) {
        for (let i = 0; i < segments.length; i++) {
          const seg = segments[i];
          if (!seg.fromCity || !seg.toCity || !seg.depDate || !seg.arrDate) {
            throw new Error(`Segment ${i + 1} is missing required fields (From/To City or Dates)`);
          }
          if (!seg.flightNumber) {
            throw new Error(`Segment ${i + 1} is missing flight number`);
          }
        }
      }

      ['adult', 'children', 'infants'].forEach((group) => {
        flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Fare`] = Number(fare[group].fare);
        flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Ticket_Tax`] = Number(fare[group].tax);
        flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Fare_GST`] = Number(fare[group].gst);
        flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Fare_Service_Charge`] = Number(fare[group].service);
        flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_GST_OnService`] = Number(fare[group].gstService);
        flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Fare_Total`] = Number(fare[group].total);
      });
      
      const payload = {
        ...flightDetails,
        ...(segments.length > 0 ? { segments } : {}),
      }
      
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/update-flight-details/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          signal: controller.signal,
          body: JSON.stringify(payload),
        }
      );
      
      const data = await res.json();
      if (data.success) {
        setError(null);
        toast.success("Flight updated successfully!");
      } else {
        throw new Error(data.errors[0] || "Update failed");
      }
    } catch (err) {
      console.error("Error updating flight:", err);
      const errorMsg = err.name === 'AbortError' ? 'Request timeout. Please try again.' : (err.message || 'Failed to update flight');
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      clearTimeout(timeout);
      setSubmitting(false);
    }
  };
  const disableChildFields = flightDetails ? flightDetails.Child < 1 : true;
  const disableInfantFields = flightDetails ? flightDetails.Infants < 1 : true;

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600 font-medium">Loading flight details...</span>
      </div>
    );

  if (!flightDetails)
    return (
      <div className="text-center mt-10 text-red-500">
        <p>{error || 'Flight not found'}</p>
      </div>
    );

  return (
    <div className="bg-[#f3faf9] min-h-screen">
      <h1 className="bg-[#20b2aa] text-white px-6 py-4 text-xl font-semibold">
        Edit Flight Details
      </h1>

      {error && (
        <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <span className="text-red-600 text-xl">⚠️</span>
          <div>
            <h3 className="font-semibold text-red-800">Error</h3>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="px-6 py-6 max-w-6xl mx-auto space-y-6">
        {/* Reference Details */}
        <section className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-700">Booking Details</h2>
          <div className="flex flex-wrap gap-4">
            <InputField label="Reference Number" name="ReferenceNum" value={flightDetails.ReferenceNum} disabled readOnly />
            <InputField label="Airline Request Number *" name="AirLines_RequestNum" value={flightDetails.AirLines_RequestNum} onChange={handleFlightDetailsChanges} required />
            <SelectField
              label="Trip Type *"
              name="Trip_Type"
              value={flightDetails.Trip_Type}
              onChange={handleFlightDetailsChanges}
              options={[
                { value: "OneWay", label: "One Way" },
                { value: "RoundTrip", label: "Round Trip" },
                { value: "multicity", label: "Multi City" },
              ]}
              required
            />
            <InputField label="Booking Date *" type="date" name="Booking_Date" value={flightDetails.Booking_Date ? new Date(flightDetails.Booking_Date).toISOString().split("T")[0] : ''} onChange={handleFlightDetailsChanges} required />
          </div>
        </section>

        {/* Flight Details */}
        <section className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-700">Primary Flight Details</h2>
          <div className="flex flex-wrap gap-4">
            <SelectField label="From City *" name="From_City" value={flightDetails.From_City} onChange={handleFlightDetailsChanges} options={[{ value: "", label: "-- Select City --" }, ...allCities]} required />
            <SelectField label="To City *" name="To_City" value={flightDetails.To_City} onChange={handleFlightDetailsChanges} options={[{ value: "", label: "-- Select City --" }, ...allCities]} required />
            <InputField label="Departure Date *" type="date" name="Dep_Date" value={flightDetails.Dep_Date ? new Date(flightDetails.Dep_Date).toISOString().split("T")[0] : ''} onChange={handleFlightDetailsChanges} required />
            <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
              <label className="font-medium mb-1">Departure Time *</label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  name="Dep_HH"
                  value={formatTime(flightDetails.Dep_HH)}
                  onChange={handleFlightDetailsChanges}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                  {hours.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
                <select
                  name="Dep_MM"
                  value={formatTime(flightDetails.Dep_MM)}
                  onChange={handleFlightDetailsChanges}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                  {minutes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <InputField label="Arrival Date *" type="date" name="Arrival_Date" value={flightDetails.Arrival_Date ? new Date(flightDetails.Arrival_Date).toISOString().split("T")[0] : ''} onChange={handleFlightDetailsChanges} required />
            <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
              <label className="font-medium mb-1">Arrival Time *</label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  name="Arrival_HH"
                  value={formatTime(flightDetails.Arrival_HH)}
                  onChange={handleFlightDetailsChanges}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                  {hours.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
                <select
                  name="Arrival_MM"
                  value={formatTime(flightDetails.Arrival_MM)}
                  onChange={handleFlightDetailsChanges}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                  {minutes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {/* duration */}
            <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
              <label className="font-medium mb-1">Duration Time *</label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  name="Duration_HH"
                  value={formatTime(flightDetails.Duration_HH)}
                  onChange={handleFlightDetailsChanges}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                  {hours.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
                <select
                  name="Duration_MM"
                  value={formatTime(flightDetails.Duration_MM)}
                  onChange={handleFlightDetailsChanges}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                  {minutes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <InputField label="From Terminal" name="From_Terminal" value={flightDetails.From_Terminal} onChange={handleFlightDetailsChanges} required />
            <InputField label="To Terminal" name="To_Terminal" value={flightDetails.To_Terminal} onChange={handleFlightDetailsChanges} required />
            <InputField label="Ticket Number *" name="Tik_Number" value={flightDetails.Tik_Number} onChange={handleFlightDetailsChanges} required />
            <InputField label="Airline PNR *" name="Air_PNR" value={flightDetails.Air_PNR} onChange={handleFlightDetailsChanges} required />
            <SelectField
              label="Flight Class *"
              name="Flight_Class"
              value={flightDetails.Flight_Class}
              onChange={handleFlightDetailsChanges}
              options={[
                { value: "Economy", label: "Economy" },
                { value: "Premium Economy", label: "Premium Economy" },
                { value: "Business", label: "Business" },
                { value: "First", label: "First Class" },
              ]}
              required
            />
            <InputField label="Flight Number *" name="Flight_Number" value={flightDetails.Flight_Number} onChange={handleFlightDetailsChanges} required />
            <InputField label="Flight No Outbond" name="Flight_Number_Outbond" value={flightDetails.Flight_Number_Outbond} onChange={handleFlightDetailsChanges} required />
            <SelectField
              label="Flight Name *"
              name="Flight_Name"
              value={flightDetails.Flight_Name}
              onChange={handleFlightDetailsChanges}
              options={[
                {value:"", label:"Choose"},
                ...airlines
              ]}
              required 
            />
            <InputField label="Airline Code *" name="Airline_Code" value={flightDetails.Airline_Code} disabled readOnly />
            <SelectField
              label="Flight Type *"
              name="Flight_Type"
              value={flightDetails.Flight_Type}
              onChange={handleFlightDetailsChanges}
              options={[
                {value: "Domestic", label:"Domestic"},
                {value:"International", label:"International"}
              ]}
              required
            />
            <InputField label="Checkin Baggage *" type="number" name="Checked_In_Baggage" value={flightDetails.Checked_In_Baggage} onChange={handleFlightDetailsChanges} required />
            <InputField label="Cabin Baggage *" type="number" name="Cabin_Baggage" value={flightDetails.Cabin_Baggage} onChange={handleFlightDetailsChanges} required />
            <InputField label="Seat Number *" name="Seat_Number" value={flightDetails.Seat_Number} onChange={handleFlightDetailsChanges} required />
            <InputField label="Class Number *" name="Class_Number" value={flightDetails.Class_Number} onChange={handleFlightDetailsChanges} required />
            <InputField label="Adults *" type="number" name="Adult" value={flightDetails.Adult} onChange={handleFlightDetailsChanges} required />
            <InputField label="Child" type="number" name="Child" value={flightDetails.Child} onChange={handleFlightDetailsChanges} />
            <InputField label="Infants" type="number" name="Infants" value={flightDetails.Infants} onChange={handleFlightDetailsChanges} />
            <SelectField
              label="Student"
              name="Chk_Student"
              value={flightDetails.Chk_Student}
              onChange={handleFlightDetailsChanges}
              options={[
                {value:"No", label:"No"},
                {value:"Yes", label:"Yes"}
              ]}
            />
            <SelectField
              label="Refund Status *"
              name="Refund_Status"
              value={flightDetails.Refund_Status}
              onChange={handleFlightDetailsChanges}
              options={[
                { value: "Refundable", label: "Refundable" },
                { value: "NonRefundable", label: "Non-Refundable" },
              ]}
              required
            />
          </div>
        </section>

        {/* Fare Details */}
        <section className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-700">Fare Entry Details</h2>

          {["adult", "children", "infants"].map((group) => {
            const isDisabled =
              (group === "children" && disableChildFields) ||
              (group === "infants" && disableInfantFields);

            return (
              <div key={group} className="space-y-3">
                <h3 className="text-md font-semibold text-gray-600 capitalize">
                  {group} Fare
                </h3>

                <div className="flex flex-wrap gap-4">
                  {["fare", "tax", "gst", "service", "gstService"].map((field) => (
                    <InputField
                      key={field}
                      label={`${field.replace(/([A-Z])/g, " $1")} (${group})`}
                      type="number"
                      value={fare[group][field]}
                      onChange={(e) =>
                        handleFareChange(group, field, e.target.value)
                      }
                      disabled={isDisabled}
                    />
                  ))}

                  <InputField
                    label="Total"
                    type="number"
                    value={fare[group].total}
                    onChange={() => {}}
                    disabled={true}
                  />
                </div>
              </div>
            );
          })}
        </section>

        {/* Multi-Segment Section */}
        <section className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-700">Multi-Segment Legs</h2>
            <button
              type="button"
              onClick={addSegment}
              className="px-4 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition"
            >
              + Add Segment
            </button>
          </div>

          {segments.length === 0 ? (
            <p className="text-gray-500 text-sm">No segments added yet.</p>
          ) : (
            segments.map((seg) => (
              <div key={seg.id} className="border rounded-lg p-4 space-y-2 bg-gray-50">
                <div className="flex flex-wrap gap-4">
                  <SelectField label="From City *" name={`fromCity_${seg.id}`} value={seg.fromCity} onChange={(e) => handleSegmentChange(seg.id, "fromCity", e.target.value)} options={[{ value: "", label: "-- Select City --" }, ...allCities]} required />
                  <SelectField label="To City *" name={`toCity_${seg.id}`} value={seg.toCity} onChange={(e) => handleSegmentChange(seg.id, "toCity", e.target.value)} options={[{ value: "", label: "-- Select City --" }, ...allCities]} required />
                  <InputField label="Departure Date" type="date" name={`depDate_${seg.id}`} value={seg.depDate} onChange={(e) => handleSegmentChange(seg.id, "depDate", e.target.value)} />
                  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
                    <label className="font-medium mb-1">Departure Time *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        name={`depHH_${seg.id}`}
                        value={formatTime(seg.depHH)}
                        onChange={(e) => handleSegmentChange(seg.id, "depHH", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {hours.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <select
                        name={`depMM_${seg.id}`}
                        value={formatTime(seg.depMM)}
                        onChange={(e) => handleSegmentChange(seg.id, "depMM", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {minutes.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <InputField label="Arrival Date" type="date" name={`arrDate_${seg.id}`} value={seg.arrDate} onChange={(e) => handleSegmentChange(seg.id, "arrDate", e.target.value)} />
                  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
                    <label className="font-medium mb-1">Arrival Time *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        name={`arrHH_${seg.id}`}
                        value={formatTime(seg.arrHH)}
                        onChange={(e) => handleSegmentChange(seg.id, "arrHH", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {hours.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <select
                        name={`arrMM_${seg.id}`}
                        value={formatTime(seg.arrMM)}
                        onChange={(e) => handleSegmentChange(seg.id, "arrMM", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {minutes.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {/* duration time */}
                  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
                    <label className="font-medium mb-1">Duration Time *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        name={`Duration_HH_${seg.id}`}
                        value={formatTime(seg.Duration_HH)}
                        onChange={(e) => handleSegmentChange(seg.id, "Duration_HH", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {hours.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <select
                        name={`Duration_MM_${seg.id}`}
                        value={formatTime(seg.Duration_MM)}
                        onChange={(e) => handleSegmentChange(seg.id, "Duration_MM", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {minutes.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {/* layover time */}
                  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
                    <label className="font-medium mb-1">Layover Time *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        name={`Layover_HH_${seg.id}`}
                        value={formatTime(seg.Layover_HH)}
                        onChange={(e) => handleSegmentChange(seg.id, "Layover_HH", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {hours.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <select
                        name={`Layover_MM_${seg.id}`}
                        value={formatTime(seg.Layover_MM)}
                        onChange={(e) => handleSegmentChange(seg.id, "Layover_MM", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {minutes.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <InputField label="From Terminal" name={`fromTerm_${seg.id}`} value={seg.fromTerm} onChange={(e) => handleSegmentChange(seg.id, "fromTerm", e.target.value)} />
                  <InputField label="To Terminal" name={`toTerm_${seg.id}`} value={seg.toTerm} onChange={(e) => handleSegmentChange(seg.id, "toTerm", e.target.value)} />
                  {/* <InputField label="Flight Name" name={`flightName_${seg.id}`} /> */}
                  <InputField label="Airline Code" name={`airlineCode_${seg.id}`} value={seg.airlineCode} onChange={(e) => handleSegmentChange(seg.id, "airlineCode", e.target.value)} />
                  <InputField label="Flight Number *" name={`flightNumber_${seg.id}`} value={seg.flightNumber} onChange={(e) => handleSegmentChange(seg.id, "flightNumber", e.target.value)} />
                </div>
                <button
                  type="button"
                  onClick={() => removeSegment(seg.id)}
                  className="text-red-600 hover:underline text-sm"
                >
                  Remove Segment
                </button>
              </div>
            ))
          )}
        </section>

        {/* --- Save Button --- */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className={`font-semibold px-6 py-2 rounded-lg transition ${submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#111] text-[#ffd700] hover:opacity-90'}`}
          >
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
        {/* --- Separator and Back Button --- */}
        <div className="mb-6">
          <NavLink to="/admin-dashboard"
              className='inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gray-600 border border-gray-600 rounded-md shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition duration-150 ease-in-out'>
              &larr; Back to Dashboard
          </NavLink>
        </div>
      </form>
    </div>
  );
};

export default EditFlightDetails;