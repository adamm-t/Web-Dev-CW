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

// Calculate the time until 7:00 AM in Egypt on 18 December 2026.
app.get('/countdown', function (req, res) {
  // Egypt is two hours ahead of UTC on this date.
  const releaseDate = new Date('2026-12-18T07:00:00+02:00');
  const currentTime = Date.now();

  // Find how many seconds are left using the server's clock.
  let secondsLeft = Math.floor((releaseDate.getTime() - currentTime) / 1000);
  if (secondsLeft < 0) {
    secondsLeft = 0;
  }

  // Find whole days, then take their seconds away from the time left.
  const days = Math.floor(secondsLeft / 86400);
  secondsLeft = secondsLeft - days * 86400;

  // Do the same for hours and minutes. The remainder is seconds.
  const hours = Math.floor(secondsLeft / 3600);
  secondsLeft = secondsLeft - hours * 3600;
  const minutes = Math.floor(secondsLeft / 60);
  secondsLeft = secondsLeft - minutes * 60;

  // Put the numbers together for the sign-in page.
  const countdown = days + ' days ' + hours + ' hours ' +
    minutes + ' minutes ' + secondsLeft + ' seconds';
  res.set('Cache-Control', 'no-store');
  res.json({ countdown: countdown });
});

app.use(limiter); // Limit the other requests, but not the countdown above.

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
