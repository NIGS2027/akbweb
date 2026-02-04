import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

/**
 * Authentication Middleware
 * Verifies JWT token from cookies and attaches user data to request
 */
export const auth = async (req, res, next) => {
    try{
        // extract the token from cookies
        let token = req.cookies.token;
        
        // if token missing return response
        if(!token){
            return res.status(401).json({
                success:false,
                message:'Please login first',
            });
        }

        // verify the token
        try{
            const decode = jwt.verify(token.trim(), process.env.JWT_SECRET);
            
            // Validate decoded token has required fields
            if (!decode.id || !decode.email || !decode.role) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid token structure'
                });
            }
            
            req.user = decode;
            next();
        }
        catch(error){
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success:false,
                    message:'Token expired. Please login again',
                });
            }
            return res.status(401).json({
                success:false,
                message:'Invalid or expired token',
            });
        }
    }
    catch(error){
        console.error("Error in auth middleware:", error);
        return res.status(500).json({
            success:false,
            message:'Error validating token'
        })
    }
}

/**
 * Admin Authorization Middleware
 * Checks if authenticated user has admin role
 * Must be used after auth middleware
 */
export const isAdmin = async (req, res, next) => {
    try{
        // Verify user exists and has admin role
        if(!req.user){
            return res.status(401).json({
                success:false,
                message:'User not authenticated'
            });
        }

        if(req.user.role !== "admin"){
            return res.status(403).json({
                success:false,
                message:'Access denied. Admin privileges required'
            });
        }
        next();
    }
    catch(error){
        console.error("Error in isAdmin middleware:", error);
        return res.status(500).json({
            success:false,
            message:'Error checking admin privileges',
        });
    }
}