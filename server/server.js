import express from "express";
import dotenv from "dotenv";
import cors from "cors";

// Load environment variables FIRST
dotenv.config();

// Import after dotenv so env vars are available
import connectDB from "./config/db.js";
import routes from "./routes/index.js";
import errorHandler, { notFoundHandler } from "./middlewares/errorHandler.js";

/**
 * Order of middleware matters:
 * 1. CORS - Allow cross-origin requests
 * 2. Body parsers - Parse JSON and URL-encoded bodies
 * 3. API routes - Main application routes
 * 4. Not Found handler - Catch undefined routes
 * 5. Error handler - Global error handling (MUST be last)
 */

const app = express();

// MIDDLEWARE

// Enable CORS for all origins (configure for production)
app.use(cors());

// Parse JSON bodies (for API requests)
app.use(express.json());

// Parse URL-encoded bodies (for form submissions)
app.use(express.urlencoded({ extended: true }));

// ROUTES

// Health check at root
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "User Management API is running",
    health: "/api/health",
  });
});

// Mount aggregated all API routes at /api
app.use("/api", routes);

// ERROR HANDLING

// Handle 404 - Route not found
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// SERVER STARTUP

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Express server
    app.listen(PORT, () => {
      console.log(`
        Server running in ${process.env.NODE_ENV || "development"} mode
      API:      http://localhost:${PORT}
Health:   http://localhost:${PORT}/api/health
      `);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
