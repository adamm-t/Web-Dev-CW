const express = require('express');
const { verifyToken } = require('../middlewares/authMiddlewares');
const { publishCoursework, getCourseworkByCourse, getMyCoursework } = require('../controllers/courseworkController');
const courseworkRouter = express.Router();

// Sign-in is required before using the coursework routes.
courseworkRouter.use(verifyToken);
courseworkRouter.post('/', publishCoursework);
courseworkRouter.get('/mine', getMyCoursework);
courseworkRouter.get('/course/:courseId', getCourseworkByCourse);

module.exports = courseworkRouter;
