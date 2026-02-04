// import module
import { prisma } from '../lib/prisma.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const admindb = prisma;

// Validation constants
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;
const PASSWORD_MIN_LENGTH = 8;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes

// Password strength validation (matches Joi schema)
const validatePassword = (password) => {
  if (password.length < PASSWORD_MIN_LENGTH) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  if (!/[^A-Za-z0-9]/.test(password)) return false;
  return true;
};

const validateEmail = (email) => EMAIL_REGEX.test(email);
const validatePhone = (phone) => PHONE_REGEX.test(phone);
const sanitizeInput = (str) => str.trim();

/**
 * Sign Up Handler
 * Creates a new user account with validation
 */
export const signUp = async (req, res) => {
    try{
        // Joi middleware validates input, but add extra safety checks
        let {fullName,agencyName,address,phoneNumber,email,password,confirmPassword}=req.body;

        // Double-check validation (Joi should have done this)
        if(!fullName||!agencyName||!email||!password||!confirmPassword||!address||!phoneNumber){
            return res.status(400).json({
                success:false,
                message:'All fields are required'
            })
        }

        // Sanitize inputs
        fullName = sanitizeInput(fullName);
        agencyName = sanitizeInput(agencyName);
        address = sanitizeInput(address);
        email = sanitizeInput(email).toLowerCase();
        phoneNumber = sanitizeInput(phoneNumber);

        // Validate email format
        if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        // Validate phone format
        if (!validatePhone(phoneNumber)) {
            return res.status(400).json({
                success: false,
                message: 'Phone number must be 10 digits'
            });
        }

        // check both password are same or not
        if(password!==confirmPassword){
            return res.status(400).json({
                success:false,
                message:'Passwords must match'
            });
        }

        // Validate password strength
        if (!validatePassword(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character'
            });
        }

        // Check user already exists
        const existingUser = await admindb.users.findUnique({
            where: { email },
        });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered',
            });
        }

        // Hash password
        const hashPassword=await bcrypt.hash(password,10);

        // Create user
        const user = await admindb.users.create({
            data: {
                fullName,
                agencyName,
                email,
                address,
                phoneNumber,
                password: hashPassword,
            },
        })

        // Return response without sensitive data
        return res.status(201).json({
            success:true,
            message:'User registered successfully',
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role
            }
        });

    }catch(error){
        console.error('SignUp Error:', error);
        return res.status(500).json({
            success:false,
            message:'User registration failed'
        })
    }
};

// login handler
export const logIn = async (req, res) => {
    try{
        // check user login or not
        let token=req.cookies.token;
        if(token){
            return res.status(400).json({
                success:false,
                message:'User already logged in'
            })
        }
        // fetch data from req body 
        let {email,password}=req.body;

        // checking fields are empty or not
        if(!email||!password){
            return res.status(400).json({
                success:false,
                message:'Email and password are required'
            })
        }

        // Sanitize and validate email
        email = sanitizeInput(email).toLowerCase();
        if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        // check user exist or not
        const user=await admindb.users.findUnique({where:{email}})
        if(!user){
            return res.status(401).json({
                success:false,
                message:'Invalid email or password'
            })
        }

        // Check if account is locked
        if (user.lockedUntil && new Date() < new Date(user.lockedUntil)) {
            return res.status(429).json({
                success: false,
                message: 'Account locked. Try again later'
            });
        }

        // comparing password and create cookies
        if(await bcrypt.compare(password,user.password)){
            // Reset failed login attempts on successful login
            await admindb.users.update({
                where: { id: user.id },
                data: {
                    failedLoginAttempts: 0,
                    lockedUntil: null,
                    lastLogin: new Date()
                }
            });

            const token=jwt.sign({email:user.email,id:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:"4d"});
            const { password: _, ...userData } = user;

            const options={
                httpOnly: true,
                sameSite: "None",
                secure: process.env.NODE_ENV === 'production',
                maxAge: 4 * 24 * 60 * 60 * 1000,
            };

            res.cookie("token",token,options).status(200).json({
                success:true,
                message:'Login successful',
                user:userData,
                role:user.role,
            });
        }
        else{
            // Increment failed login attempts
            const newAttempts = user.failedLoginAttempts + 1;
            const lockAccount = newAttempts >= MAX_LOGIN_ATTEMPTS;

            await admindb.users.update({
                where: { id: user.id },
                data: {
                    failedLoginAttempts: newAttempts,
                    lockedUntil: lockAccount ? new Date(Date.now() + LOCK_TIME) : null
                }
            });

            return res.status(401).json({
                success:false,
                message:'Invalid email or password'
            })
        }

    }catch(error){
        console.error('Login Error:', error);
        return res.status(500).json({
            success:false,
            message:'Login failed. Please try again'
        })
    }

}

//logout
export const logout = async (req, res) => {
  try {
    // Verify user is authenticated
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated"
      });
    }

    // Clear the token cookie
    res.clearCookie("token", {
      httpOnly: true,
      sameSite: "None",
      secure: process.env.NODE_ENV === 'production'
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong during logout",
    });
  }
};

// user profile 
export const profile = async (req, res) => {
    try{
        const userId=req.user?.id;
        if(!userId){
            return res.status(401).json({
                success:false,
                message:"User not authenticated"
            })
        }
        const user=await admindb.users.findUnique({where:{id: Number(userId)}});
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        const bookings=await admindb.booking.findMany({where:{userId}});
        const { password: _, ...userWithoutPassword } = user;
        return res.status(200).json({
            success:true,
            user:userWithoutPassword,
            bookings:bookings.length > 0 ? bookings : [],
            message:'Profile fetched successfully'
        })
    }catch(error){
        console.error('Profile Error:', error);
        return res.status(500).json({
            success:false,
            message:'Something went wrong while fetching profile'
        })
    }
}

// send all booking and user details to admin
export const adminProfileDetails = async (req, res) => {
    try{
        const users=await admindb.users.findMany();
        const bookings=await admindb.booking.findMany();
        
        if(users.length === 0){
            return res.status(200).json({
                success:true,
                users:[],
                bookings:[],
                message:"No active users found"
            })
        }
        
        // Remove passwords from all users
        const usersWithoutPasswords = users.map(user => {
            const { password: _, ...userWithoutPassword } = user;
            return userWithoutPassword;
        });
        
        return res.status(200).json({
            success:true,
            users:usersWithoutPasswords,
            bookings,
            message:'Admin profile data fetched successfully'
        })

    }catch(error){
        console.error('AdminProfileDetails Error:', error);
        return res.status(500).json({
            success:false,
            message:'Something went wrong while fetching admin profile'
        })
    }
}

// get all users with their bookings
export const getAllUsersWithBookings = async (req, res) => {
    try{
        // fetch all users with their bookings excluding deleted and inactive users
        const usersWithBookings=await admindb.users.findMany({
            include:{
                booking:true
            }
        });
        
        // Remove passwords from all users
        const sanitizedUsers = usersWithBookings.map(user => {
            const { password: _, ...userWithoutPassword } = user;
            return userWithoutPassword;
        });
        
        if(sanitizedUsers.length === 0){
            return res.status(200).json({
                success:true,
                users:[],
                message:"No active users with bookings found"
            });
        }
        
        return res.status(200).json({
            success:true,
            users:sanitizedUsers,
            message:"All users with their bookings fetched successfully"
        });
    }catch(error){
        console.error("Error fetching users with bookings:",error);
        return res.status(500).json({
            success:false,
            message:"Something went wrong while fetching users with bookings."
        });
    }
}
