// import express router
import express from 'express';
import { signUp, logIn, logout, profile, getAllUsersWithBookings } from '../controllers/Auth.js'
import { searchCity, searchFlights, getFlightAvailability } from '../controllers/searchCity.js'
import { resetPasswordToken, resetPassword } from '../controllers/resetPassword.js'
import { auth, isAdmin } from '../middlewares/auth.js'
import validate from '../middlewares/validate.js'
import { signupSchema, loginSchema } from '../validations/authSchema.js'

const router = express.Router();

// Authentication routes
router.post('/signup', validate(signupSchema, 'body'), signUp)
router.post('/login', validate(loginSchema, 'body'), logIn)
router.post('/logout', auth, logout);

// Flight search routes (public)
router.get('/search-city', searchCity)
router.get('/search-flights', searchFlights)
router.get('/flight-availability', getFlightAvailability)

// User routes (protected)
router.get('/profile', auth, profile)

// Password reset routes
router.post('/reset-password-token', resetPasswordToken);
router.post('/reset-password', resetPassword);

// Admin routes (protected)
router.get('/all-users-with-bookings', auth, isAdmin, getAllUsersWithBookings);

// export router
export default router;