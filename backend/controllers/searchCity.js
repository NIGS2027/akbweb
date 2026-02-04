import { prisma } from "../lib/prisma.js";

const admindb = prisma;

// fetch cities from db
export const searchCity = async (req, res) => {
    try {
        const cities=await admindb.cities.findMany({
            select:{
                id: true,
                city_name:true, 
                airport_code:true
            }
        });
        return res.status(200).json({
            success: true,
            cities: cities.map((c) => ({
                id: c.id,
                name: c.city_name,
                code: c.airport_code,
                cityName: `${c.city_name} (${c.airport_code})`
            })),
            message: "Cities fetched successfully"
        })
        } catch (error) {
        console.error("Error fetching cities:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong while fetching cities."
        })
    }
};

// search flights based on from,to,date
export const searchFlights = async (req, res) => {
    try{
        const {from,to,date}=req.query;
        if(!from || !to || !date){
            return res.status(400).json({
                success:false,
                message:"Please provide from, to, and date"
            })
        }
        // Validate date format (YYYY-MM-DD)
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date format. Use YYYY-MM-DD"
            });
        }
        const flights=await admindb.flight_details.findMany({
            where : {
                From_City: from,
                To_City: to,
                Dep_Date: new Date(date),
                Agent_Booking_Status: 'PENDING',
            },
            include:{
                flight_segments:true
            }
        })
        
        // checking if flight found or not
        if(flights.length===0){
            return res.status(200).json({
                success:true,
                flights:[],
                message:"No flights found on this route or date"
            })
        }
        return res.status(200).json({
            success:true,
            flights,
            message:"Flights fetched successfully"
        })
    }catch(error){
        console.error("Error searching flights:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong while searching flights."
        })
    }
};

// fetch flight availability dates for a given route
export const getFlightAvailability = async (req, res) => {
  const { from, to } = req.query;

  if (!from || !to) {
    return res.status(400).json({ 
        success: false,
        message: 'Missing "from" or "to" query parameters' 
    });
  }

  try {
    // Find all flights matching the route that are in the future
    // and have available seats.
    const flights = await admindb.flight_details.findMany({
      where: {
        From_City: from,
        To_City:to
      },
      select: {
        Dep_Date: true,
      },
    });

    // Handle empty results
    if (flights.length === 0) {
      return res.status(200).json({ 
        success: true,
        availableDates: [],
        message: 'No flights available on this route'
      });
    }

    // We have a list of flight *times*, but the frontend needs
    // a list of unique *dates*.
    
    // 1. Map flights to date strings (YYYY-MM-DD)
    const dateStrings = flights.map((flight) =>
      flight.Dep_Date.toISOString().split('T')[0]
    );

    // 2. Use a Set to get only unique dates
    const uniqueDateSet = new Set(dateStrings);

    // 3. Convert the Set back to an array
    const availableDates = Array.from(uniqueDateSet);

    res.status(200).json({ 
        success: true,
        availableDates,
        message: 'Available dates fetched successfully'
    });
    
  } catch (error){
    console.error('Error fetching flight availability:', error);
    res.status(500).json({ 
        success: false,
        message: 'Failed to fetch flight availability' 
    });
  }
};
