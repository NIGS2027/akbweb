import { prisma } from "../lib/prisma.js";

const admindb = prisma;

// view all flights controller
export const getAllListedFlights = async (req, res) => {
    try{
        // Pagination support
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, parseInt(req.query.limit) || 20);
        const skip = (page - 1) * limit;

        // Fetch paginated flights and total count
        const [flights, totalCount] = await Promise.all([
            admindb.flight_details.findMany({
                where: { Delete_Flag: false },
                skip: skip,
                take: limit,
                orderBy: { Dep_Date: 'asc' }
            }),
            admindb.flight_details.count({ where: { Delete_Flag: false } })
        ]);

        const airlines=await admindb.airlines.findMany();
        // map airline names to flights
        const flightsWithAirlineLogo = flights.map((flight) => {
        const airline = airlines.find(
            (airline) => airline.Airline_Code === flight.Airline_Code
        );
        return {
            ...flight,
            Airline_Logo: airline ? airline.Logo_Path : null
        };
        });

        const totalPages = Math.ceil(totalCount / limit);
        
        return res.status(200).json({
            success:true,
            flights:flightsWithAirlineLogo,
            pagination: {
                page,
                limit,
                totalFlights: totalCount,
                totalPages
            },
            message:"Listed flights fetched successfully"   
        });
    }catch(error){
        console.error("Error fetching listed flights:",error);
        return res.status(500).json({
            success:false,
            message:"Something went wrong while fetching listed flights."
        });
    }
}

// get flight by id controller
export const getFlightById = async (req, res) => {
    const { id } = req.params;
    
    // Validate ID parameter
    if (!id || isNaN(Number(id))) {
        return res.status(400).json({ 
            success: false, 
            message: "Invalid flight ID format" 
        });
    }

    try {
        const flight = await admindb.flight_details.findUnique({ 
            where: { id: Number(id) }, 
            include: { flight_segments: true }
        });

        if (!flight) return res.status(404).json({ 
            success: false, 
            message: "Flight not found" 
        });

        return res.status(200).json({ 
            success: true, 
            flight,
            message: "Flight fetched successfully"
        });
    } catch (err) {
        console.error("Error fetching flight by ID:", err);
        res.status(500).json({ 
            success: false, 
            message: "Failed to fetch flight details" 
        });
    }
}