import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import connectDB from "./config/db";

// Route imports
import authRoutes from "./routes/auth.routes";
import departmentRoutes from "./routes/department.routes";
import studentRoutes from "./routes/student.routes";
import facultyRoutes from "./routes/faculty.routes";
import courseRoutes from "./routes/course.routes";
import attendanceRoutes from "./routes/attendance.routes";
import examRoutes from "./routes/exam.routes";
import feeRoutes from "./routes/fee.routes";
import noticeRoutes from "./routes/notice.routes";
import leaveRoutes from "./routes/leave.routes";
import timetableRoutes from "./routes/timetable.routes";
import analyticsRoutes from "./routes/analytics.routes";
import libraryRoutes from "./routes/library.routes";
import hostelRoutes from "./routes/hostel.routes";
import transportRoutes from "./routes/transport.routes";
import admissionRoutes from "./routes/admission.routes";
import eventRoutes from "./routes/event.routes";
import agencyRoutes from "./routes/agency.routes";
import inquiryRoutes from "./routes/inquiry.routes";

import { errorHandler } from "./middleware/errorHandler";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000,http://localhost:3001")
  .split(",")
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Not allowed by CORS: ${origin}`));
    }
  },
  credentials: true,
}));
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

// Static files for uploads
app.use("/uploads", express.static("uploads"));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/timetables", timetableRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/library", libraryRoutes);
app.use("/api/hostels", hostelRoutes);
app.use("/api/transport", transportRoutes);
app.use("/api/admissions", admissionRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/agencies", agencyRoutes);
app.use("/api/inquiries", inquiryRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "College ERP API is running", timestamp: new Date() });
});

// Error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
  });
};

startServer();

export default app;
