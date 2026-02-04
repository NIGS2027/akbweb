import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {NavLink} from "react-router-dom"

// input field
const InputField = ({ label, type = "text", name, value, onChange, required, disabled, readOnly }) => (
  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
    <label className="font-medium mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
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

// select field
const SelectField = ({ label, name, options, value, onChange, required }) => (
  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
    <label className="font-medium mb-1">{label}</label>
    <select
      name={name}
      value={value}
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

const AddFlight = () => {
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  
  // fare details
  const [fare, setFare] = useState({
    adult: { fare: "", tax: "", gst: "", service: "", gstService: "", total: 0 },
    children: { fare: "", tax: "", gst: "", service: "", gstService: "", total: 0 },
    infants: { fare: "", tax: "", gst: "", service: "", gstService: "", total: 0 },
  });

  // Neccessary details to add flight
  const [flightDetails, setFlightDetails] = useState({
    ReferenceNum:"" , AirLines_RequestNum:"", Trip_Type:"OneWay", Booking_Date:"", From_City:"", To_City:"", Dep_Date:"", Dep_HH:0, Dep_MM:0,Duration_HH:0,Duration_MM:0,
    Tik_Number:"", Air_PNR:"",Flight_Class:"Economy", From_Terminal:"", To_Terminal:"", Arrival_Date:"", Arrival_HH:0, Arrival_MM:0, Flight_Type:"Domestic",
    Adult:1, Child:0, Infants:0, Chk_Student:"No", Airline_Code:"",Flight_Number_Outbond:"", Flight_Name:"", Flight_Number:"",
    Checked_In_Baggage:"", Cabin_Baggage:"",Seat_Number:"", Class_Number:"", Refund_Status:"NonRefundable", Adult_Fare:0, Adult_Ticket_Tax:0,
    Adult_Fare_GST:0, Adult_Fare_Service_Charge:0, Adult_GST_OnService:0, Adult_Fare_Total:0,Children_Fare:0, Children_Ticket_Tax:0,
    Children_Fare_GST:0, Children_Fare_Service_Charge:0, Children_GST_OnService:0, Children_Fare_Total:0, Infants_Fare:0, Infants_Ticket_Tax:0,
    Infants_Fare_GST:0, Infants_Fare_Service_Charge:0, Infants_GST_OnService:0, Infants_Fare_Total:0         
  });

  // Memoized hours and minutes arrays
  const hours = React.useMemo(() => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")), []);
  const minutes = React.useMemo(() => Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")), []);

  // fetch referece number from backend
  const fetchReferenceNum=async ()=>{
    try{
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      
      const response=await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/generate-referenceNum`,{
        method:'get',
        credentials:'include',
        signal: controller.signal
      });
      clearTimeout(timeout);
      
      const data=await response.json();
      if(data.success){
        setFlightDetails((prev)=>({
          ...prev,
          ReferenceNum:data.referenceNumber
        }));
      }
    }catch(error){
      console.error('Error fetching reference number:', error);
      toast.error("Can't fetch reference number")
    }
  }
  // fetch city and airline names
  useEffect(()=>{
    const fetchWithTimeout = async (url, timeout = 5000) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      try {
        const res = await fetch(url, { 
          method: 'get',
          credentials: 'include',
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        return res;
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    };

    // Fetch cities
    fetchWithTimeout(`${import.meta.env.VITE_BACKEND_URL}/api/v1/user/search-city`)
      .then((res) => res.json())
      .then((data) => {
        const cities = Array.isArray(data) ? data : data.cities;
        const formattedCities=cities?.map((c)=>({
          value:`${c.cityName}`,
          label:`${c.cityName}`
        }))
        setAllCities(formattedCities || []);
      })
      .catch((err) => {
        console.error("Error fetching city data:", err);
        toast.error("Error fetching city data");
      });

    // Fetch airlines
    fetchWithTimeout(`${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/get-airline-names`)
    .then((res)=>res.json())
    .then((data)=>{
      if(data.success){
        const formattedAirlines=data.airlines?.map((airline)=>({
          value:`${airline.Airline_Name}`,
          label:`${airline.Airline_Name}`,
          code: airline.Airline_Code
          }));
          setAirlines(formattedAirlines || []);
      }
    })
    .catch((err)=>{
      console.error("Error fetching airline names:",err);
      toast.error("Error fetching airline names");
    });

    fetchReferenceNum();
  },[])

  const handleFlightDetailsChanges = (e) => {
    setFlightDetails({ ...flightDetails, [e.target.name]: e.target.value });
    setFormError(null); // Clear error on input change
    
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
  
  const [allCities, setAllCities] = useState([]); // store all cities from backend
  const [airlines, setAirlines] = useState([]); // store airline names from backend
  const [segments, setSegments] = useState([]);
  const [segmentValues, setSegmentValues] = useState({});

  const handleSegmentChange = (segId, fieldName, value) => {
    setSegmentValues((prev) => ({
      ...prev,
      [`${fieldName}_${segId}`]: value,
    }));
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


  const disableChildFields = flightDetails.Child < 1;
  const disableInfantFields = flightDetails.Infants < 1;

  const addSegment = () => {
    setSegments((prev) => [...prev, { id: Date.now() }]);
  };

  const removeSegment = (id) => {
    setSegments((prev) => prev.filter((seg) => seg.id !== id));
    // Clean up state for this segment
    setSegmentValues((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((key) => {
        if (key.endsWith(`_${id}`)) {
          delete updated[key];
        }
      });
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setLoading(true);
    
    try{
      // Validate required fields
      if (!flightDetails.From_City || !flightDetails.To_City) {
        throw new Error('Please select departure and arrival cities');
      }
      if (!flightDetails.Dep_Date || !flightDetails.Arrival_Date) {
        throw new Error('Please select departure and arrival dates');
      }
      if (flightDetails.Adult < 1) {
        throw new Error('At least one adult passenger is required');
      }

      ['adult', 'children', 'infants'].forEach((group) => {
      flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Fare`] = Number(fare[group].fare);
      flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Ticket_Tax`] = Number(fare[group].tax);
      flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Fare_GST`] = Number(fare[group].gst);
      flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Fare_Service_Charge`] = Number(fare[group].service);
      flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_GST_OnService`] = Number(fare[group].gstService);
      flightDetails[`${group.charAt(0).toUpperCase() + group.slice(1)}_Fare_Total`] = Number(fare[group].total);
      });
      
      // Collect segment data with corrected field name matching
      const segmentData = segments.map((seg) => {
        const getVal = (fieldName) => segmentValues[`${fieldName}_${seg.id}`] || "";
        
        // Validate required segment fields
        if (!getVal("fromCity") || !getVal("toCity") || !getVal("depDate") || !getVal("arrDate")) {
          throw new Error(`Segment is missing required fields (From/To City or Dates)`);
        }
        
        if (!getVal("flightNumber")) {
          throw new Error(`Segment is missing flight number`);
        }
        
        return {
          fromCity: getVal("fromCity"),
          toCity: getVal("toCity"),
          depDate: getVal("depDate"),
          depHH: getVal("Dep_HH") || "0",
          depMM: getVal("Dep_MM") || "0",
          arrDate: getVal("arrDate"),
          arrHH: getVal("Arrival_HH") || "0",
          arrMM: getVal("Arrival_MM") || "0",
          durHH: getVal("Duration_HH") || "0",
          durMM: getVal("Duration_MM") || "0",
          layHH: getVal("Layover_HH") || "0",
          layMM: getVal("Layover_MM") || "0",
          fromTerm: getVal("fromTerm"),
          toTerm: getVal("toTerm"),
          airlineCode: getVal("airlineCode"),
          flightNumber: getVal("flightNumber"),
        };
      });
      
      const payload = { ...flightDetails, segments: segmentData };
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/admin/add-flight`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Flight added successfully!");
        // Reset form after successful submission
        setFlightDetails({
          ReferenceNum:"" , AirLines_RequestNum:"", Trip_Type:"OneWay", Booking_Date:"", From_City:"", To_City:"", Dep_Date:"", Dep_HH:0, Dep_MM:0,Duration_HH:0,Duration_MM:0,
          Tik_Number:"", Air_PNR:"",Flight_Class:"Economy", From_Terminal:"", To_Terminal:"", Arrival_Date:"", Arrival_HH:0, Arrival_MM:0, Flight_Type:"Domestic",
          Adult:1, Child:0, Infants:0, Chk_Student:"No", Airline_Code:"",Flight_Number_Outbond:"", Flight_Name:"", Flight_Number:"",
          Checked_In_Baggage:"", Cabin_Baggage:"",Seat_Number:"", Class_Number:"", Refund_Status:"NonRefundable", Adult_Fare:0, Adult_Ticket_Tax:0,
          Adult_Fare_GST:0, Adult_Fare_Service_Charge:0, Adult_GST_OnService:0, Adult_Fare_Total:0,Children_Fare:0, Children_Ticket_Tax:0,
          Children_Fare_GST:0, Children_Fare_Service_Charge:0, Children_GST_OnService:0, Children_Fare_Total:0, Infants_Fare:0, Infants_Ticket_Tax:0,
          Infants_Fare_GST:0, Infants_Fare_Service_Charge:0, Infants_GST_OnService:0, Infants_Fare_Total:0
        });
        setSegments([]);
        setSegmentValues({});
        fetchReferenceNum();
      } else {
        throw new Error(data.message || "Failed to add flight");
      }
    }catch(error){
      console.error("Error adding flight:", error);
      setFormError(error.message || "Something went wrong");
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="bg-[#f3faf9] min-h-screen">
      <h1 className="bg-[#20b2aa] text-white px-6 py-4 text-xl font-semibold">
        Add Flight
      </h1>

      <form onSubmit={handleSubmit} className="px-6 py-6 max-w-6xl mx-auto space-y-6">
        {formError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {formError}
          </div>
        )}
        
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
            <InputField label="Booking Date *" type="date" name="Booking_Date" value={flightDetails.Booking_Date} onChange={handleFlightDetailsChanges} required />
          </div>
        </section>

        {/* Flight Details */}
        <section className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-700">Primary Flight Details</h2>
          <div className="flex flex-wrap gap-4">
            <SelectField label="From City *" name="From_City" value={flightDetails.From_City} onChange={handleFlightDetailsChanges} options={[{ value: "", label: "-- Select City --" }, ...allCities]} required />
            <SelectField label="To City *" name="To_City" value={flightDetails.To_City} onChange={handleFlightDetailsChanges} options={[{ value: "", label: "-- Select City --" }, ...allCities]} required />
            <InputField label="Departure Date *" type="date" name="Dep_Date" value={flightDetails.Dep_Date} onChange={handleFlightDetailsChanges} required />
            <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
              <label className="font-medium mb-1">Departure Time *</label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  name="Dep_HH"
                  value={flightDetails.Dep_HH}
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
                  value={flightDetails.Dep_MM}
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
            <InputField label="Arrival Date *" type="date" name="Arrival_Date" value={flightDetails.Arrival_Date} onChange={handleFlightDetailsChanges} required />
            <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
              <label className="font-medium mb-1">Arrival Time *</label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  name="Arrival_HH"
                  value={flightDetails.Arrival_HH}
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
                  value={flightDetails.Arrival_MM}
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
                  value={flightDetails.Duration_HH}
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
                  value={flightDetails.Duration_MM}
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
            <InputField label="From Terminal *" name="From_Terminal" value={flightDetails.From_Terminal} onChange={handleFlightDetailsChanges} required />
            <InputField label="To Terminal *" name="To_Terminal" value={flightDetails.To_Terminal} onChange={handleFlightDetailsChanges} required />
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
            <InputField label="Flight Number *" name="Flight_Number" value={flightDetails.Flight_Number} onChange={handleFlightDetailsChanges} required  />
            <InputField label="Flight No Outbond *" name="Flight_Number_Outbond" value={flightDetails.Flight_Number_Outbond} onChange={handleFlightDetailsChanges} required />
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
                  <SelectField 
                    label="From City *" 
                    name={`fromCity_${seg.id}`} 
                    value={segmentValues[`fromCity_${seg.id}`] || ""}
                    onChange={(e) => handleSegmentChange(seg.id, "fromCity", e.target.value)}
                    options={[{ value: "", label: "-- Select City --" }, ...allCities]}
                    required
                  />
                  <SelectField 
                    label="To City *" 
                    name={`toCity_${seg.id}`} 
                    value={segmentValues[`toCity_${seg.id}`] || ""}
                    onChange={(e) => handleSegmentChange(seg.id, "toCity", e.target.value)}
                    options={[{ value: "", label: "-- Select City --" }, ...allCities]}
                    required
                  />
                  <InputField 
                    label="Departure Date" 
                    type="date" 
                    name={`depDate_${seg.id}`}
                    value={segmentValues[`depDate_${seg.id}`] || ""}
                    onChange={(e) => handleSegmentChange(seg.id, "depDate", e.target.value)}
                    required
                  />
                  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
                    <label className="font-medium mb-1">Departure Time *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        name={`Dep_HH_${seg.id}`}
                        value={segmentValues[`Dep_HH_${seg.id}`] || "00"}
                        onChange={(e) => handleSegmentChange(seg.id, "Dep_HH", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {hours.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <select
                        name={`Dep_MM_${seg.id}`}
                        value={segmentValues[`Dep_MM_${seg.id}`] || "00"}
                        onChange={(e) => handleSegmentChange(seg.id, "Dep_MM", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {minutes.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <InputField 
                    label="Arrival Date" 
                    type="date" 
                    name={`arrDate_${seg.id}`}
                    value={segmentValues[`arrDate_${seg.id}`] || ""}
                    onChange={(e) => handleSegmentChange(seg.id, "arrDate", e.target.value)}
                    required
                  />
                  <div className="flex flex-col flex-[1_1_240px] min-w-[220px]">
                    <label className="font-medium mb-1">Arrival Time *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        name={`Arrival_HH_${seg.id}`}
                        value={segmentValues[`Arrival_HH_${seg.id}`] || "00"}
                        onChange={(e) => handleSegmentChange(seg.id, "Arrival_HH", e.target.value)}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400">
                        {hours.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <select
                        name={`Arrival_MM_${seg.id}`}
                        value={segmentValues[`Arrival_MM_${seg.id}`] || "00"}
                        onChange={(e) => handleSegmentChange(seg.id, "Arrival_MM", e.target.value)}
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
                        value={segmentValues[`Duration_HH_${seg.id}`] || "00"}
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
                        value={segmentValues[`Duration_MM_${seg.id}`] || "00"}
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
                        value={segmentValues[`Layover_HH_${seg.id}`] || "00"}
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
                        value={segmentValues[`Layover_MM_${seg.id}`] || "00"}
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
                  <InputField 
                    label="From Terminal" 
                    name={`fromTerm_${seg.id}`}
                    value={segmentValues[`fromTerm_${seg.id}`] || ""}
                    onChange={(e) => handleSegmentChange(seg.id, "fromTerm", e.target.value)}
                  />
                  <InputField 
                    label="To Terminal" 
                    name={`toTerm_${seg.id}`}
                    value={segmentValues[`toTerm_${seg.id}`] || ""}
                    onChange={(e) => handleSegmentChange(seg.id, "toTerm", e.target.value)}
                  />
                  <InputField 
                    label="Airline Code" 
                    name={`airlineCode_${seg.id}`}
                    value={segmentValues[`airlineCode_${seg.id}`] || ""}
                    onChange={(e) => handleSegmentChange(seg.id, "airlineCode", e.target.value)}
                  />
                  <InputField 
                    label="Flight Number *" 
                    name={`flightNumber_${seg.id}`}
                    value={segmentValues[`flightNumber_${seg.id}`] || ""}
                    onChange={(e) => handleSegmentChange(seg.id, "flightNumber", e.target.value)}
                    required
                  />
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

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className={`font-semibold px-6 py-2 rounded-lg ${
              loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-[#111] text-[#ffd700] hover:opacity-90'
            }`}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </button>
          <button
            type="reset"
            disabled={loading}
            className={`font-semibold px-6 py-2 rounded-lg ${
              loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gray-700 text-white hover:bg-gray-800'
            }`}
          >
            Clear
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
}

export default AddFlight
