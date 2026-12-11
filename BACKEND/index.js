const express = require('express');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const path = require('path');

const userRouter = require('./routes/userRoutes');
const authRouter = require('./routes/authRoutes');
const courseRouter = require('./routes/courseRoutes');
const enrolmentRouter = require('./routes/enrolmentRoutes');
const lecturerCourseRouter = require('./routes/lecturerCourseRoutes');
const courseworkRouter = require('./routes/courseworkRoutes');
const submissionRouter = require('./routes/submissionRoutes');

// Create an instance of the Express application
const app = express(); 

// Rate limiting middleware to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Allow each IP up to 100 requests in 15 minutes
  message: 'Too many requests from this IP, please try again later.'
});
 
// Use middleware to parse JSON data from request bodies
app.use(express.json());
app.use(cors({
  origin: 'http://127.0.0.1:5500',
  credentials: true
}));
app.use(cookieParser());
app.use(limiter); // Apply rate limiting to all requests

app.use('/users', userRouter);
app.use('/auth', authRouter);
app.use('/courses', courseRouter);
app.use('/enrolments', enrolmentRouter);
app.use('/lecturer-courses', lecturerCourseRouter);
app.use('/coursework', courseworkRouter);
app.use('/submissions', submissionRouter);

// Serve the frontend from the same website as the backend.
app.use(express.static(path.join(__dirname, '../FRONTEND')));

module.exports = {
  app,
};
