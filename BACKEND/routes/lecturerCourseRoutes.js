const express = require('express');
const { verifyToken, verifyAdmin } = require('../middlewares/authMiddlewares');
const { createAssignment, deleteAssignment, getMyCourses } = require('../controllers/lecturerCourseController');
const lecturerCourseRouter = express.Router();

// Lecturers can see their own courses after signing in.
lecturerCourseRouter.get('/my-courses', verifyToken, getMyCourses);

// Only administrators can assign or remove lecturers.
lecturerCourseRouter.post('/', verifyAdmin, createAssignment);
lecturerCourseRouter.delete('/:lecturerId/:courseId', verifyAdmin, deleteAssignment);

module.exports = lecturerCourseRouter;
