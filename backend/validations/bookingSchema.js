import Joi from 'joi';

const segmentSchema = Joi.object({
  fromCity: Joi.string().required().label("From City"),
  toCity: Joi.string().required().label("To City"),
  depDate: Joi.date().required().label("Departure Date"),
  depHH: Joi.number().min(0).max(23).required().label("Departure Hour"),
  depMM: Joi.number().min(0).max(59).required().label("Departure Minute"),
  arrDate: Joi.date().required().label("Arrival Date"),
  arrHH: Joi.number().min(0).max(23).required().label("Arrival Hour"),
  arrMM: Joi.number().min(0).max(59).required().label("Arrival Minute"),
  fromTerm: Joi.string().required().label("From Terminal"),
  toTerm: Joi.string().required().label("To Terminal"),
  durHH: Joi.number().integer().min(0).max(24).optional().label("Duration Hours"),
  durMM: Joi.number().integer().min(0).max(59).optional().label("Duration Minutes"),
  layHH: Joi.number().integer().min(0).max(24).optional().label("Layover Hours"),
  layMM: Joi.number().integer().min(0).max(59).optional().label("Layover Minutes"),
  airlineCode: Joi.string().required().label("Airline Code"),
  flightNumber: Joi.string().required().label("Flight Number"),
});

export const bookingSchema = Joi.object({
  ReferenceNum: Joi.string().required(),
  AirLines_RequestNum: Joi.string().required(),
  Trip_Type: Joi.string().required(),
  Booking_Date: Joi.required(),

  From_City: Joi.string().required(),
  To_City: Joi.string().required(),
  Dep_Date: Joi.required(),
  Dep_HH: Joi.number().required(),
  Dep_MM: Joi.number().required(),
  Tik_Number: Joi.string().required(),
  Air_PNR: Joi.string().required(),
  Flight_Class: Joi.string().required(),
  From_Terminal: Joi.string().required(),
  To_Terminal: Joi.string().required(),
  Arrival_Date: Joi.required(),
  Arrival_HH: Joi.number().required(),
  Arrival_MM: Joi.number().required(),
  Duration_HH: Joi.number().required(),
  Duration_MM: Joi.number().required(),

  Flight_Type: Joi.string().required(),
  Adult: Joi.number().min(0).required(),
  Child: Joi.number().min(0).required(),
  Infants: Joi.number().min(0).required(),
  Chk_Student: Joi.string().required(),
  Airline_Code: Joi.string().required(),
  Flight_Number_Outbond: Joi.string().required(),
  Flight_Name: Joi.string().required(),
  Flight_Number: Joi.string().required(),
  Checked_In_Baggage: Joi.string().required(),
  Cabin_Baggage: Joi.string().required(),
  Seat_Number: Joi.string().required(),
  Class_Number: Joi.string().required(),
  Refund_Status: Joi.string().required(),

  Adult_Fare: Joi.number().required(),
  Adult_Ticket_Tax: Joi.number().required(),
  Adult_Fare_GST: Joi.number().required(),
  Adult_Fare_Service_Charge: Joi.number().required(),
  Adult_GST_OnService: Joi.number().required(),
  Adult_Fare_Total: Joi.number().required(),

  // Child fare fields – required only if Child > 0
  Children_Fare: Joi.number().when('Child', { is: Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null)}),
  Children_Ticket_Tax: Joi.number().when('Child', { is: Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null)}),
  Children_Fare_GST: Joi.number().when('Child', { is: Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null)}),
  Children_Fare_Service_Charge: Joi.number().when('Child', { is: Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null)}),
  Children_GST_OnService: Joi.number().when('Child', { is: Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null)}),
  Children_Fare_Total: Joi.number().when('Child', { is: Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null)}),

  // Infants fare fields – required only if Infants > 0
  Infants_Fare: Joi.number().when('Infants', { is : Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null) }),
  Infants_Ticket_Tax: Joi.number().when('Infants', { is : Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null) }),
  Infants_Fare_GST: Joi.number().when('Infants', { is : Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null) }),
  Infants_Fare_Service_Charge: Joi.number().when('Infants', { is : Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null) }),
  Infants_GST_OnService: Joi.number().when('Infants', { is : Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null) }),
  Infants_Fare_Total: Joi.number().when('Infants', { is : Joi.number().greater(0), then: Joi.required(), otherwise: Joi.optional().allow(null) }),

  // ✅ New addition — validate layover segments
  segments: Joi.array()
    .items(segmentSchema)
    .unique((a, b) => a.fromCity === b.fromCity && a.toCity === b.toCity)
    .messages({
      'array.unique': 'Duplicate layover segment with same From and To city detected.',
    })
    .optional(),

});

// Flight addition/update validation schema
export const addFlightSchema = Joi.object({
  Airline_Code: Joi.string().required().label("Airline Code"),
  From_City: Joi.string().required().label("From City"),
  To_City: Joi.string().required().label("To City"),
  Dep_Date: Joi.date().required().label("Departure Date"),
  Dep_HH: Joi.number().integer().min(0).max(23).required().label("Departure Hour"),
  Dep_MM: Joi.number().integer().min(0).max(59).required().label("Departure Minute"),
  Arrival_Date: Joi.date().required().label("Arrival Date"),
  Arrival_HH: Joi.number().integer().min(0).max(23).required().label("Arrival Hour"),
  Arrival_MM: Joi.number().integer().min(0).max(59).required().label("Arrival Minute"),
  Flight_Number: Joi.string().required().label("Flight Number"),
  Flight_Name: Joi.string().required().label("Flight Name"),
  Checked_In_Baggage: Joi.string().optional().label("Checked-In Baggage"),
  Cabin_Baggage: Joi.string().optional().label("Cabin Baggage"),
  segments: Joi.array().items(segmentSchema).optional().label("Flight Segments"),
});
