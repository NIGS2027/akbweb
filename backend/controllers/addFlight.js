import { bookingSchema } from '../validations/bookingSchema.js';
import { prisma } from "../lib/prisma.js";

const admindb = prisma;

// Input validation
const validateDate = (dateString) => {
  const date = new Date(dateString);
  return !isNaN(date.getTime()) ? date : null;
};

const validateNumber = (value) => {
  const num = Number(value);
  return !isNaN(num) ? num : null;
};

const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.trim();
};

// genrate reference number with duplicate prevention
export const generateRefNum = async (req, res) => {
  try {
    let referenceNumber;
    let isUnique = false;
    let attempts = 0;
    const maxAttempts = 5;

    while (!isUnique && attempts < maxAttempts) {
      // Step 1: Get current flight count from DB
      const count = await admindb.flight_details.count();
      const nextNumber = (count + 1).toString().padStart(3, "0");

      // Step 2: Generate 3 random uppercase alphabets
      const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      let randomLetters = "";
      for (let i = 0; i < 3; i++) {
        randomLetters += letters.charAt(Math.floor(Math.random() * letters.length));
      }

      // Step 3: Combine fixed + random + numeric parts
      referenceNumber = `AKB${randomLetters}${nextNumber}`;

      // Step 4: Check uniqueness
      const existing = await admindb.flight_details.findUnique({
        where: { ReferenceNum: referenceNumber }
      });

      if (!existing) {
        isUnique = true;
      } else {
        attempts++;
      }
    }

    if (!isUnique) {
      return res.status(500).json({
        success: false,
        message: "Unable to generate unique reference number"
      });
    }

    return res.status(200).json({
      success: true,
      referenceNumber
    });
  } catch (error) {
    console.error("Error generating reference number:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to generate reference number"
    });
  }
};

// get airline names controller
export const getAirlineNames = async (req, res) => {
  try{  
    // get airline names and code from db
    const airlines=await admindb.airlines.findMany({
        select:{
            id:true,
            Airline_Name:true,
            Airline_Code:true
        }
    });
    return res.status(200).json({
        success:true, 
        airlines,
        message:"Airline names fetched successfully"
    });
  }catch(error){
    console.error("Error fetching airline names:",error);
    return res.status(500).json({ 
        success:false,
        message:"Something went wrong while fetching airline names."
    });
  } 
};

// create add flight handler
export const addFlight = async (req, res) => {
    try{
        // fetch flight data from req body
        const { value: flightData, error } = bookingSchema.validate(req.body, { abortEarly: false });
        if(error){
            const errorMessages = error.details.map((detail) => detail.message);
            return res.status(400).json({
                success:false,
                message:errorMessages[0],
                errors:errorMessages
            });
        }

        const {segments,...flightDetails}=flightData;

        // Validate reference number
        if (!flightDetails.ReferenceNum || typeof flightDetails.ReferenceNum !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Invalid reference number'
            });
        }

        // Check for duplicate flight
        const checkFlight = await admindb.flight_details.findUnique({
            where:{ReferenceNum: sanitizeString(flightDetails.ReferenceNum)}
        });
        if(checkFlight){
          return res.status(409).json({
            success:false,
            message:'Flight with this reference number already exists'
          })
        }

        // Validate dates
        const bookingDate = validateDate(flightDetails.Booking_Date);
        const depDate = validateDate(flightDetails.Dep_Date);
        const arrivalDate = validateDate(flightDetails.Arrival_Date);

        if (!bookingDate || !depDate || !arrivalDate) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format'
            });
        }

        // Validate numbers
        const depHH = validateNumber(flightDetails.Dep_HH);
        const depMM = validateNumber(flightDetails.Dep_MM);
        const arrHH = validateNumber(flightDetails.Arrival_HH);
        const arrMM = validateNumber(flightDetails.Arrival_MM);
        const durHH = validateNumber(flightDetails.Duration_HH);
        const durMM = validateNumber(flightDetails.Duration_MM);

        if (depHH === null || depMM === null || arrHH === null || arrMM === null || durHH === null || durMM === null) {
            return res.status(400).json({
                success: false,
                message: 'Invalid time values'
            });
        }

        // Validate segments if provided
        if (Array.isArray(segments) && segments.length > 0) {
            for (let i = 0; i < segments.length; i++) {
                const seg = segments[i];
                const segDepDate = validateDate(seg.depDate);
                const segArrDate = validateDate(seg.arrDate);
                
                if (!segDepDate || !segArrDate) {
                    return res.status(400).json({
                        success: false,
                        message: `Invalid date in segment ${i + 1}`
                    });
                }

// Validate segment time values
        const segDepHH = validateNumber(seg.depHH);
        const segDepMM = validateNumber(seg.depMM);
        const segArrHH = validateNumber(seg.arrHH);
        const segArrMM = validateNumber(seg.arrMM);
        const segDurHH = validateNumber(seg.durHH);
        const segDurMM = validateNumber(seg.durMM);
        const segLayHH = validateNumber(seg.layHH);
        const segLayMM = validateNumber(seg.layMM);

        if (segDepHH === null || segDepMM === null || segArrHH === null || segArrMM === null) {
          return res.status(400).json({
            success: false,
            message: `Invalid time values in segment ${i + 1}`
          });
        }

        if (segDurHH === null || segDurMM === null) {
          return res.status(400).json({
            success: false,
            message: `Invalid duration in segment ${i + 1}`
          });
        }
      }

      const segmentData = segments.map((seg, i) => ({
                reference_num: sanitizeString(flightDetails.ReferenceNum),
                segment_order: i + 1,
                from_city: sanitizeString(seg.fromCity),
                to_city: sanitizeString(seg.toCity),
                dep_date: validateDate(seg.depDate),
                dep_hh: validateNumber(seg.depHH) || 0,
                dep_mm: validateNumber(seg.depMM) || 0,
                arr_date: validateDate(seg.arrDate),
                arr_hh: validateNumber(seg.arrHH) || 0,
                arr_mm: validateNumber(seg.arrMM) || 0,
                Duration_HH: validateNumber(seg.durHH) || 0,
                Duration_MM: validateNumber(seg.durMM) || 0,
                Layover_HH: validateNumber(seg.layHH) || 0,
                Layover_MM: validateNumber(seg.layMM) || 0,
                terminal_from: sanitizeString(seg.fromTerm),
                terminal_to: sanitizeString(seg.toTerm),
                airline_code: sanitizeString(seg.airlineCode),
                flight_number: sanitizeString(seg.flightNumber),
            }));

            // Use transaction for data consistency
            await admindb.flight_details.create({
                data: {
                    ...flightDetails,
                    ReferenceNum: sanitizeString(flightDetails.ReferenceNum),
                    Flight_Name: sanitizeString(flightDetails.Flight_Name),
                    Airline_Code: sanitizeString(flightDetails.Airline_Code),
                    From_City: sanitizeString(flightDetails.From_City),
                    To_City: sanitizeString(flightDetails.To_City),
                    Flight_Number: sanitizeString(flightDetails.Flight_Number),
                    Flight_Class: sanitizeString(flightDetails.Flight_Class),
                    Booking_Date: bookingDate,
                    Dep_Date: depDate,
                    Arrival_Date: arrivalDate,
                    Dep_HH: depHH,
                    Dep_MM: depMM,
                    Arrival_HH: arrHH,
                    Arrival_MM: arrMM,
                    Duration_HH: durHH,
                    Duration_MM: durMM,
                    stops: segments.length
                },
            });

            await admindb.flight_segments.createMany({ data: segmentData });
            
            return res.status(201).json({
                success: true,
                message: "Flight and segments added successfully"
            });
        }
        else{
            // Create main flight without segments
            await admindb.flight_details.create({
                data: {
                    ...flightDetails,
                    ReferenceNum: sanitizeString(flightDetails.ReferenceNum),
                    Flight_Name: sanitizeString(flightDetails.Flight_Name),
                    Airline_Code: sanitizeString(flightDetails.Airline_Code),
                    From_City: sanitizeString(flightDetails.From_City),
                    To_City: sanitizeString(flightDetails.To_City),
                    Flight_Number: sanitizeString(flightDetails.Flight_Number),
                    Flight_Class: sanitizeString(flightDetails.Flight_Class),
                    Booking_Date: bookingDate,
                    Dep_Date: depDate,
                    Arrival_Date: arrivalDate,
                    Dep_HH: depHH,
                    Dep_MM: depMM,
                    Arrival_HH: arrHH,
                    Arrival_MM: arrMM,
                    Duration_HH: durHH,
                    Duration_MM: durMM,
                    stops: 0
                },
            });

            return res.status(201).json({
                success:true,
                message:'Flight added successfully'
            })
        }
    }catch(error){
        console.error('Error adding flight:', error);
        return res.status(500).json({
            success:false,
            message:'Failed to add flight details'
        });
    }
}

export const updateFlightDetails = async (req, res) => {
  const { id } = req.params;

  try {
    // Validate ID
    const flightId = validateNumber(id);
    if (flightId === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid flight ID'
      });
    }

    // Check flight exists
    const flight = await admindb.flight_details.findUnique({
      where: { id: flightId }
    });
    if (!flight) {
      return res.status(404).json({
        success: false,
        message: 'Flight not found'
      });
    }

    const { segments, ...flightDetails } = req.body;

    // Validate dates
    const bookingDate = validateDate(flightDetails.Booking_Date);
    const depDate = validateDate(flightDetails.Dep_Date);
    const arrivalDate = validateDate(flightDetails.Arrival_Date);

    if (!bookingDate || !depDate || !arrivalDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format'
      });
    }

    // Prepare parent table data
    const updateData = {
      ...flightDetails,
      Flight_Name: sanitizeString(flightDetails.Flight_Name),
      Airline_Code: sanitizeString(flightDetails.Airline_Code),
      From_City: sanitizeString(flightDetails.From_City),
      To_City: sanitizeString(flightDetails.To_City),
      Flight_Number: sanitizeString(flightDetails.Flight_Number),
      Flight_Class: sanitizeString(flightDetails.Flight_Class),
      Booking_Date: bookingDate,
      Dep_Date: depDate,
      Arrival_Date: arrivalDate,
      Dep_HH: validateNumber(flightDetails.Dep_HH),
      Dep_MM: validateNumber(flightDetails.Dep_MM),
      Arrival_HH: validateNumber(flightDetails.Arrival_HH),
      Arrival_MM: validateNumber(flightDetails.Arrival_MM),
      Duration_HH: validateNumber(flightDetails.Duration_HH),
      Duration_MM: validateNumber(flightDetails.Duration_MM),
    };

    if (Array.isArray(segments) && segments.length > 0){
      // Validate segments
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        const segDepDate = validateDate(seg.depDate);
        const segArrDate = validateDate(seg.arrDate);
        
        if (!segDepDate || !segArrDate) {
          return res.status(400).json({
            success: false,
            message: `Invalid date in segment ${i + 1}`
          });
        }

        // Validate segment time values
        const segDepHH = validateNumber(seg.depHH);
        const segDepMM = validateNumber(seg.depMM);
        const segArrHH = validateNumber(seg.arrHH);
        const segArrMM = validateNumber(seg.arrMM);
        const segDurHH = validateNumber(seg.durHH);
        const segDurMM = validateNumber(seg.durMM);

        if (segDepHH === null || segDepMM === null || segArrHH === null || segArrMM === null) {
          return res.status(400).json({
            success: false,
            message: `Invalid time values in segment ${i + 1}`
          });
        }

        if (segDurHH === null || segDurMM === null) {
          return res.status(400).json({
            success: false,
            message: `Invalid duration in segment ${i + 1}`
          });
        }
      }

      await admindb.flight_segments.deleteMany({
        where: { reference_num: flight.ReferenceNum },
      });

      await admindb.flight_segments.createMany({
        data: segments.map((seg, i) => ({
          reference_num: flight.ReferenceNum,
          segment_order: i + 1,
          from_city: sanitizeString(seg.fromCity),
          to_city: sanitizeString(seg.toCity),
          dep_date: validateDate(seg.depDate),
          dep_hh: validateNumber(seg.depHH) || 0,
          dep_mm: validateNumber(seg.depMM) || 0,
          arr_date: validateDate(seg.arrDate),
          arr_hh: validateNumber(seg.arrHH) || 0,
          arr_mm: validateNumber(seg.arrMM) || 0,
          Duration_HH: validateNumber(seg.durHH) || 0,
          Duration_MM: validateNumber(seg.durMM) || 0,
          Layover_HH: validateNumber(seg.layHH) || 0,
          Layover_MM: validateNumber(seg.layMM) || 0,
          terminal_from: sanitizeString(seg.fromTerm),
          terminal_to: sanitizeString(seg.toTerm),
          airline_code: sanitizeString(seg.airlineCode),
          flight_number: sanitizeString(seg.flightNumber),
        })),
      });

      // Update stops count
      updateData.stops = segments.length;
    } else {
      // No segments, set stops to 0
      updateData.stops = 0;
    }

    await admindb.flight_details.update({
      where: { id: flightId },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: "Flight details updated successfully"
    });
  } catch (error) {
    console.error("Error updating flight details:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update flight details"
    });
  }
};


// get segments

export const deleteFlightDetails = async (req, res) => {
  const {ReferenceNum}=req.body;
  
  try{
    if(!ReferenceNum || typeof ReferenceNum !== 'string'){
      return res.status(400).json({
        success:false,
        message:'Valid reference number is required'
      })
    }

    const sanitizedRef = sanitizeString(ReferenceNum);
    const flight = await admindb.flight_details.findUnique({
      where:{ReferenceNum: sanitizedRef}
    })
    
    if(!flight){
      return res.status(404).json({
        success:false,
        message:'Flight not found'
      })
    }

    // Soft delete the flight
    await admindb.flight_details.update({
      where:{ReferenceNum: sanitizedRef},
      data:{Delete_Flag:true}
    })

    return res.status(200).json({
      success:true,
      message:'Flight deleted successfully'
    })
  }catch(error){
    console.error('Error deleting flight:', error)
    return res.status(500).json({
      success:false,
      message:'Failed to delete flight'
    })
  }
}

export const getSegments = async (req, res) => {
  const { referenceNum } = req.params;
  
  if(!referenceNum || typeof referenceNum !== 'string'){
    return res.status(400).json({
      success:false,
      message:'Valid reference number is required'
    })
  }

  try {
    const sanitizedRef = sanitizeString(referenceNum);
    
    // Verify flight exists and is not deleted
    const flight = await admindb.flight_details.findUnique({
      where: { ReferenceNum: sanitizedRef }
    });

    if (!flight) {
      return res.status(404).json({
        success: false,
        message: 'Flight not found'
      });
    }

    if (flight.Delete_Flag) {
      return res.status(404).json({
        success: false,
        message: 'Flight has been deleted'
      });
    }

    const segments = await admindb.flight_segments.findMany({
      where: { reference_num: sanitizedRef },
      orderBy: { segment_order: "asc" },
    });

    return res.status(200).json({ 
      success: true, 
      segments,
      message: 'Segments fetched successfully'
    });
  } catch (err) {
    console.error('Error fetching segments:', err);
    return res.status(500).json({ 
      success: false, 
      message: "Failed to fetch segments" 
    });
  }
}
