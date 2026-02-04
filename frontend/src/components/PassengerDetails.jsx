import { useState } from 'react'
import { toast } from 'react-toastify';
import { useLocation } from 'react-router-dom';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

const PassengerDetails = () => {
  const [passengerDetails,setPassengerDetails]=useState({
    fullName:"",
    gender:"",
    phone:"",
    email:"",
    dateOfBirth:"",
    passportNumber:"",
    passportExpiryDate:"",
    selectedTicketPrice:"",
    passengerType:""
  })
  const [loading, setLoading] = useState(false);
  const location=useLocation()
  const flight=location.state?.flight;
  const stops=flight?.flight_segments?.length || 0;
  const changeHandler=(e)=>{
    const { name, value } = e.target;
    setPassengerDetails({...passengerDetails, [name]: value.trim()});
    if(name === 'passengerType'){
      const type = value;
      if(type){
        setPassengerDetails((prev)=>({
          ...prev,
          selectedTicketPrice: flight[type] || ""
        }))
      }
    }

  }
  // send data to backend
  const sendDetails=async (e)=>{
    e.preventDefault()
    
    // Validate inputs
    if (!passengerDetails.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }
    if (!passengerDetails.phone.trim() || !PHONE_REGEX.test(passengerDetails.phone.trim())) {
      toast.error("Phone number must be a valid 10-digit number");
      return;
    }
    if (passengerDetails.email && !EMAIL_REGEX.test(passengerDetails.email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (!passengerDetails.dateOfBirth) {
      toast.error("Date of birth is required");
      return;
    }
    if (!passengerDetails.gender) {
      toast.error("Gender is required");
      return;
    }
    if (!passengerDetails.passportNumber.trim()) {
      toast.error("Passport number is required");
      return;
    }
    if (!passengerDetails.passportExpiryDate) {
      toast.error("Passport expiry date is required");
      return;
    }
    if (!passengerDetails.passengerType) {
      toast.error("Passenger type is required");
      return;
    }

    const travelDate = new Date(flight.Dep_Date);
    const expiryDate = new Date(passengerDetails.passportExpiryDate);

    // Validate dates
    if (isNaN(travelDate.getTime()) || isNaN(expiryDate.getTime())) {
      toast.error("Invalid date format");
      return;
    }

    // Calculate 6 months from travel date
    const sixMonthsAfterTravel = new Date(travelDate);
    sixMonthsAfterTravel.setMonth(sixMonthsAfterTravel.getMonth() + 6);

    // Validation check
    if (expiryDate < sixMonthsAfterTravel) {
      toast.error("Passport must be valid for at least 6 months from the date of travel.");
      return;
    }
    
    const ticketPrice = Number(passengerDetails.selectedTicketPrice);
    if (ticketPrice < 1) {
      toast.error('Select valid ticket price');
      return;
    }
    
    setLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    try{
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/v1/booking/save-flight-details`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: passengerDetails.fullName.trim(),
          phone: passengerDetails.phone.trim(),
          email: passengerDetails.email.trim(),
          passportNumber: passengerDetails.passportNumber.trim(),
          dateOfBirth: passengerDetails.dateOfBirth,
          passportExpiryDate: passengerDetails.passportExpiryDate,
          gender: passengerDetails.gender,
          passengerType: passengerDetails.passengerType,
          airline: flight.Flight_Name,
          flightNumber: flight.Flight_Number,
          departureCity: flight.From_City,
          arrivalCity: flight.To_City,
          departureAirport: flight.From_Terminal,
          arrivalAirport: flight.To_Terminal,
          departureTime: flight.Dep_Date,
          departureHH: flight.Dep_HH,
          departureMM: flight.Dep_MM,        
          arrivalHH: flight.Arrival_HH,      
          arrivalMM: flight.Arrival_MM,
          arrivalTime: flight.Arrival_Date,
          travelClass: flight.Flight_Class,
          price: ticketPrice,
          bookingReference: flight.ReferenceNum,
          seatNumber: flight.Seat_Number,
          durationHH: flight.Duration_HH,
          durationMM: flight.Duration_MM,
          layoverHH: flight.flight_segments?.[0]?.Layover_HH,
          layoverMM: flight.flight_segments?.[0]?.Layover_MM,
          stops: stops,
          firstStop: flight.flight_segments?.[0]?.from_city || "",
          secondStop: flight.flight_segments?.[1]?.from_city || ""
        }),
        credentials: "include",
        signal: controller.signal
      });
      
      // if (!response.ok) {
      //   throw new Error(response.message || `HTTP Error: ${response.status}`);
      // }
      
      const data = await response.json();
      if (data.success) {
        toast.success(data.message || "Passengers details added successfully!");
        setPassengerDetails({
          fullName: "",
          gender: "",
          phone: "",
          email: "",
          dateOfBirth: "",
          passportNumber: "",
          passportExpiryDate: "",
          selectedTicketPrice: "",
          passengerType: ""
        });
      } else {
        toast.error(data.message || "Failed to add flight details");
      }
    }catch(error){
      const errorMsg = error.message || "Error saving passenger details";
      toast.error(errorMsg);
    }finally{
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }
  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-6 py-4 flex items-center justify-between rounded-t-2xl">
        <h2 className="text-2xl font-semibold">Passenger Details</h2>
        <span className="bg-blue-700 px-3 py-1 rounded-full text-sm">{flight?.Flight_Class || "N/A"} - ₹{passengerDetails.selectedTicketPrice || "0"}</span>
      </div>

      {/* Body */}
      <form onSubmit={sendDetails} className="p-6 space-y-6">
        {/* Personal Info */}
        <div className="space-y-4">
          <p className='text-red-600 font-semibold'>Important: Enter your name as it is mentioned on your passport. Passport should be valid for minimum 6 months from the date of travel.</p>
          <h3 className="text-indigo-600 font-semibold mb-4">Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium block mb-1">Full Name*</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={passengerDetails.fullName}
                onChange={changeHandler}
                name="fullName"
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={passengerDetails.email}
                onChange={changeHandler}
                name="email"
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Phone Number*</label>
              <input
                type="tel"
                placeholder="Enter 10-digit phone number"
                value={passengerDetails.phone}
                onChange={changeHandler}
                name="phone"
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Date Of Birth *</label>
              <input
                type="date"
                value={passengerDetails.dateOfBirth}
                onChange={changeHandler}
                name="dateOfBirth"
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Gender</label>
              <select value={passengerDetails.gender}
              onChange={changeHandler} name="gender"
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Passport Number *</label>
              <input
                type="text"
                placeholder="Enter your passport number"
                value={passengerDetails.passportNumber}
                onChange={changeHandler}
                name="passportNumber"
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Passport Expiry Date *</label>
              <input
                type="date"
                value={passengerDetails.passportExpiryDate}
                onChange={changeHandler}
                name='passportExpiryDate'
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Passenger Type *</label>
              <select value={passengerDetails.passengerType}
              onChange={changeHandler} name="passengerType"
              required
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">Select Type</option>
                <option value="Adult_Fare_Total">Adult (12+)</option>
                <option value="Children_Fare_Total">Child (2-12)</option>
                <option value="Infants_Fare_Total">Infant (0-2)</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Ticket Price *</label>
              <input
                type="text"
                value={Number(passengerDetails.selectedTicketPrice) ? passengerDetails.selectedTicketPrice : 'Not Available'}
                onChange={changeHandler}
                name="selectedTicketPrice"
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
                readOnly
              />
            </div>
          </div>
        </div>

        {/* Flight Fare */}
        <div className="border-t pt-4">
          <div className="flex justify-between items-center text-gray-700 mb-2">
            <span>{flight?.Flight_Name || "N/A"} {flight?.Flight_Number || "N/A"}</span>
            <span>{flight?.Flight_Class || "N/A"}</span>
          </div>
          <div className="flex justify-between items-center font-semibold text-gray-900">
            <span>Total Amount</span>
            <span className="text-blue-600">₹{passengerDetails.selectedTicketPrice || "0"}</span>
          </div>
        </div>

        {/* Book Button */}
        <button 
          type='submit'
          disabled={loading}
          className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-medium py-3 rounded-lg mt-4 hover:from-indigo-700 hover:to-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
          {loading ? 'Processing...' : `Book Flight - ₹${passengerDetails.selectedTicketPrice || '0'}`}
        </button>
      </form>
    </div>
  );
};

export default PassengerDetails;
