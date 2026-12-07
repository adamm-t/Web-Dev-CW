const express = require('express');
const { verifyToken, verifyAdmin } = require('../middlewares/authMiddlewares');
const { createEnrolment, deleteEnrolment, getMyCourses } = require('../controllers/enrolmentController');
const enrolmentRouter = express.Router();

// Students can see their own courses after signing in.
enrolmentRouter.get('/my-courses', verifyToken, getMyCourses);

// Only administrators can add or remove enrolments.
enrolmentRouter.post('/', verifyAdmin, createEnrolment);
enrolmentRouter.delete('/:studentId/:courseId', verifyAdmin, deleteEnrolment);

module.exports = enrolmentRouter;
