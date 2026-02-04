import express from 'express';
import { auth, isAdmin } from '../middlewares/auth.js'
import validate from '../middlewares/validate.js'
import { bookingSchema } from '../validations/bookingSchema.js'
import { addFlight, generateRefNum, getAirlineNames, updateFlightDetails, getSegments, deleteFlightDetails } from '../controllers/addFlight.js';
import { getAllListedFlights, getFlightById } from '../controllers/viewFlights.js';
import { adminProfileDetails } from '../controllers/Auth.js';

const router = express.Router();

// route to add flight details
router.get('/get-admin-profile', auth, isAdmin, adminProfileDetails);
router.post('/add-flight', auth, isAdmin, addFlight);
router.put('/delete-flight-details', auth, isAdmin, deleteFlightDetails)
router.get('/generate-referenceNum', auth, isAdmin, generateRefNum); 
router.get('/get-airline-names', auth, isAdmin, getAirlineNames);
router.get('/get-all-flights', auth, isAdmin, getAllListedFlights); 
router.get('/get-flight/:id', auth, isAdmin, getFlightById); 
router.put('/update-flight-details/:id', auth, isAdmin, updateFlightDetails);
router.get('/get-segments/:referenceNum', auth, isAdmin, getSegments)

export default router;