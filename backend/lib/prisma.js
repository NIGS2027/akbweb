// lib/prisma.js

// Using CommonJS require syntax, assuming your project uses it (which exports.signUp suggests)
// require('dotenv').config(); 
// const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
// const { PrismaClient } = require('../generated/prisma/client.js'); // Adjust path if needed
import dotenv from 'dotenv';
dotenv.config(); 
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import pkg from '../generated/prisma/client.js';
const { PrismaClient } = pkg;

// Configuration details taken from your .env file
const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST, 
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  port: 3306, // Standard MySQL port
  // 👇 CRITICAL SETTINGS FOR REMOTE MYSQL 8
  allowPublicKeyRetrieval: true, // Solves RSA public key error
  connectTimeout: 10000,         // 10 seconds to connect (remote can be slower)[citation:5]
  acquireTimeout: 30000,         // 30 seconds to get a connection from pool
  connectionLimit: 10,           // Adjust based on your deployment needs
  idleTimeout: 60000,            // 1 minute idle timeout
  ssl: { rejectUnauthorized: false } // Required if your DB forces SSL connections
});

// Use a global variable to prevent creating new instances during hot-reloads (Good practice for Node.js servers)
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient({ adapter });
} else {
  if (!global.prisma) {
    global.prisma = new PrismaClient({ adapter });
  }
  prisma = global.prisma;
}

// Export the single Prisma instance
export { prisma };
// module.exports = { prisma };
