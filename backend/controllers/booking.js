// import module
import { prisma } from "../lib/prisma.js";

const admindb = prisma;

// ------------- user functions ---------------
// store booking details in user db
export const addFlightDetails = async (req, res) => {
    try{
        const userId = req.user?.id;  // ✅ Get logged-in user ID
        if (!userId) {
        return res.status(401).json({
            success: false,
            message: "User not authenticated",
        });
        }
        const {fullName,passportNumber,gender,dateOfBirth,email,phone,airline,flightNumber,departureCity,arrivalCity,departureAirport,arrivalAirport,departureTime,arrivalTime,departureHH,departureMM,arrivalHH,arrivalMM,durationHH,durationMM,layoverHH,layoverMM,passengerType,travelClass,price,bookingReference,passportExpiryDate,stops,firstStop,secondStop, duration,seatNumber} = req.body;

        // check any field is empty or not
        if(!fullName || !passportNumber || !dateOfBirth || !phone || !airline || !flightNumber || !departureCity || !arrivalCity || !departureAirport || !arrivalAirport || !departureTime || !arrivalTime || !travelClass || !price || !bookingReference || !passportExpiryDate){
            return res.status(400).json({
                success:false,
                message:'All fields are required'
            })
        }

        // check reference number is unique or not
        if(await admindb.booking.findUnique({where:{bookingReference: String(bookingReference)}})){
            return res.status(409).json({
                success:false,
                message:'This tikect is already booked. Please use a different ticket'
            })
        }
        // save in db
        const flightDetail=await admindb.booking.create({
            data:{
                userId,
                fullName,
                passportNumber,
                gender,
                dateOfBirth: new Date(dateOfBirth),
                email,
                phone,
                passportExpiryDate,
                passengerType,
                airline,
                flightNumber,
                departureCity,
                arrivalCity,
                departureAirport,
                arrivalAirport,
                departureTime: new Date(departureTime),
                arrivalTime: new Date(arrivalTime),
                departureHH:Number(departureHH),
                departureMM:Number(departureMM),        
                arrivalHH:Number(arrivalHH),      
                arrivalMM:Number(arrivalMM),
                durationHH:Number(durationHH),
                durationMM:Number(durationMM),
                layoverHH:Number(layoverHH),
                layoverMM:Number(layoverMM),
                travelClass,
                price,
                bookingReference,
                passportExpiryDate: new Date(passportExpiryDate),
                duration,
                stops,
                firstStop,
                secondStop,
                seatNumber,
            }
        })
        // update agent booking status in flight details table
        await admindb.flight_details.update({
            where:{
                ReferenceNum:bookingReference
            },
            data:{
                Agent_Booking_Status:'Confirmed'
            }
        })
        return res.status(200).json({
            success:true,
            message:'flight details added successfully',
            flightDetail
        })
    }catch(error){
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Failed to add flight details'
        })
    }
};

//  get all bookings for a specific user
export const getBookingsByUserId = async (req, res) => {
    const userId=req.user.id;
    if(!userId){
        return res.status(401).json({
            success:false,
            message:'User not authenticated'
        })
    }
    try{
        const bookings=await admindb.booking.findMany({
            where:{userId}
        });
        if(!bookings || bookings.length===0){
            return res.status(200).json({
                success:true,
                bookings:[],
                message:"No bookings found for this user"
            });
        }
        return res.status(200).json({
            success:true,
            bookings,
            message:"Bookings for the user fetched successfully"
        });
    }catch(error){
        console.error("Error fetching bookings for user:",error);
        return res.status(500).json({   
            success:false,
            message:"Failed to fetch user bookings"
        });
    }
}

// get booking details by id and show to user
export const getBookingById = async (req, res) => {
    const { id } = req.params;
    if(!id){
        return res.status(400).json({
            success:false,
            message:'Booking ID is required'
        })
    }
    try {
        const booking = await admindb.booking.findUnique({ where: { id: Number(id) }});
        if (!booking) {
            return res.status(404).json({ 
                success: false, 
                message: "Booking not found" 
            });
        }
        return res.status(200).json({ 
            success: true, 
            booking,
            message: "Booking fetched successfully"
        });
    } catch (err) {
        console.error('Error fetching booking:', err);
        return res.status(500).json({ 
            success: false, 
            message: "Failed to fetch booking" 
        });
    }
}

// ----admin functions----
export const showFlightDetails = async (req, res) => {
    try{
        const userId = parseInt(req.params.id);  // ✅ Get logged-in user ID
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }
        const flightDetails=await admindb.booking.findMany({
            where:{userId: userId}
        });
        return res.status(200).json({
            success:true,
            message:'flight details fetched successfully',
            flightDetails
        })
    }catch(error){
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch flight details'
        })
    }
}

// fetch all bookings controller
export const getAllBookings = async (req, res) => {
    try{
        const bookings=await admindb.booking.findMany();
        if(!bookings || bookings.length===0){
            return res.status(404).json({
                success:false,
                message:"No bookings found"
            });
        }
        return res.status(200).json({
            success:true,
            bookings,
            message:"All bookings fetched successfully"
        });
    }catch(error){
        console.error("Error fetching all bookings:",error);
        return res.status(500).json({
            success:false,
            message:"Something went wrong while fetching all bookings."
        });
    }
}

// change booking status controller
export const changeBookingStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    if(!id || !status){
        return res.status(400).json({
            success:false,
            message:'Booking ID and status are required'
        })
    }
    
    try {
        const booking = await admindb.booking.findUnique({ where: { id: Number(id) }});
        if(!booking){
            return res.status(404).json({
                success:false,
                message:'Booking not found'
            })
        }
        
        const updatedBooking = await admindb.booking.update({
            where: { id: Number(id) },
            data: { status }
        });
        return res.status(200).json({ 
            success: true, 
            message: "Booking status updated successfully", 
            updatedBooking 
        });
    } catch (err) {
        console.error("Error updating booking status:", err);
        return res.status(500).json({ 
            success: false, 
            message: "Failed to update booking status" 
        });
    }   
}


export const cancelBooking = async (req, res) => {
    const {bookingReference}=req.body;
    
    if(!bookingReference){
        return res.status(400).json({
            success:false,
            message:'Booking reference is required'
        })
    }
    
    try{
        const checkBooking = await admindb.booking.findUnique({where:{bookingReference:String(bookingReference)}})
        if(!checkBooking){
            return res.status(404).json({
                success:false,
                message:'No booking found with this reference number'
            })
        }
        
        await admindb.flight_details.update({
            where:{ReferenceNum: String(bookingReference)},
            data:{Agent_Booking_Status:'PENDING'}
        })
        
        return res.status(200).json({
            success:true,
            message:'Booking cancelled successfully'
        })
    }catch(error){
        console.error("Error cancelling booking:",error);
        return res.status(500).json({   
            success:false,
            message:"Failed to cancel booking"
        });
    }
}
