import express from 'express'
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import cors from "cors";
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { errorHandler } from './middlewares/errorHandler.js'
import userRoute from './routes/userRoute.js';
import bookingRoute from './routes/bookingRoute.js'
import adminRoute from './routes/adminRoute.js';
import { prisma } from './lib/prisma.js';

dotenv.config();
const app = express();
app.use(helmet());
const Port = process.env.PORT || 5000;

// Track database connection status
let dbConnected = false;
let dbConnectionError = null;

// Initialize database connection on server start
const initializeDatabase = async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
    dbConnectionError = null;
    console.log('✅ Database connected successfully');
  } catch (error) {
    dbConnected = false;
    dbConnectionError = error.message;
    console.error('❌ Database connection failed:', error.message);
    // Try to reconnect after 5 seconds
    setTimeout(initializeDatabase, 5000);
  }
};

// middlewares
app.use(express.json());
app.use(express.urlencoded({ limit: '10mb' }));
app.use(cookieParser());
app.use(
    cors({
        origin: process.env.FRONTEND_URL,
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true,
        optionsSuccessStatus: 200
    })
);

// Global rate limiter (light). 100 req per 15 min per IP
app.use(rateLimit({
  windowMs: 15*60*1000,
  max: 100,
  message: { success:false, message: "Too many requests" }
}));

// Auth-specific limiter (protect login/register more aggressively)
const authLimiter = rateLimit({
  windowMs: 60*1000, // 1 minute
  max: 5,
  message: { success:false, message: "Too many auth attempts, try later" }
});
app.use("/api/v1/user/signup", authLimiter);
app.use("/api/v1/user/login", authLimiter);

// Health check endpoint - returns DB status
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        dbConnected: dbConnected,
        dbError: dbConnectionError || null,
        timestamp: new Date().toISOString()
    });
});

// Ready check endpoint - wait for DB to be ready
app.get('/api/v1/ready', (req, res) => {
  if (dbConnected) {
    return res.status(200).json({
      success: true,
      message: 'System is ready',
      dbConnected: true
    });
  } else {
    return res.status(503).json({
      success: false,
      message: 'Database not ready, please wait...',
      dbConnected: false,
      error: dbConnectionError
    });
  }
});

// routes middleware
app.use('/api/v1/admin',adminRoute);
app.use('/api/v1/user',userRoute);
app.use('/api/v1/booking',bookingRoute)

// 404 Not Found handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

app.use(errorHandler);

// Graceful shutdown handlers
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('SIGINT signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
    });
});

const server = app.listen(Port, async () => {
    console.log(`App is running on Port ${Port}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('🔄 Attempting database connection...');
    
    // Initialize DB connection on startup
    await initializeDatabase();
});
