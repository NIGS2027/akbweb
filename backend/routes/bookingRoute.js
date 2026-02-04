import express from 'express';
import { addFlightDetails, showFlightDetails, getAllBookings, getBookingById, changeBookingStatus, getBookingsByUserId, cancelBooking } from '../controllers/booking.js'
import { auth, isAdmin } from '../middlewares/auth.js'

const router = express.Router();

// Booking routes
router.post('/save-flight-details', auth, addFlightDetails);
router.get('/get-flight-details/:id', auth, showFlightDetails);
router.get('/all-bookings', auth, isAdmin, getAllBookings);
router.get('/booking-details/:id', auth, getBookingById);
router.put('/change-booking-status/:id', auth, isAdmin, changeBookingStatus);
router.get('/user-bookings', auth, getBookingsByUserId);
router.put('/cancel-booking', auth, cancelBooking);

export default router;