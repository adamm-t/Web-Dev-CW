const express = require('express');
const { verifyToken } = require('../middlewares/authMiddlewares');
const { publishCoursework, getCourseworkByCourse, getMyCoursework, deleteCoursework, updateCoursework } = require('../controllers/courseworkController');
const courseworkRouter = express.Router();

// Sign-in is required before using the coursework routes.
courseworkRouter.use(verifyToken);
courseworkRouter.post('/', publishCoursework);
courseworkRouter.get('/mine', getMyCoursework);
courseworkRouter.get('/course/:courseId', getCourseworkByCourse);
courseworkRouter.delete('/:id', deleteCoursework);
courseworkRouter.put('/:id', updateCoursework);

module.exports = courseworkRouter;
