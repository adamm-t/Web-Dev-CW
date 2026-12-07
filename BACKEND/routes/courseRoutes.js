const express = require('express');
const { verifyAdmin } = require('../middlewares/authMiddlewares');
const { getCourses, createCourse, deleteCourse } = require('../controllers/courseController');
const courseRouter = express.Router();

// Only administrators can manage the course list.
courseRouter.use(verifyAdmin);
courseRouter.get('/', getCourses);
courseRouter.post('/', createCourse);
courseRouter.delete('/:id', deleteCourse);

module.exports = courseRouter;
