const express = require('express');
const { verifyToken } = require('../middlewares/authMiddlewares');
const { publishCoursework, getCourseworkByCourse, deleteCoursework, updateCoursework } = require('../controllers/courseworkController');
const courseworkRouter = express.Router();

// Sign-in is required before using the coursework routes.
courseworkRouter.use(verifyToken);
courseworkRouter.post('/', publishCoursework);
courseworkRouter.get('/course/:courseId', getCourseworkByCourse);
courseworkRouter.delete('/:id', deleteCoursework);
courseworkRouter.put('/:id', updateCoursework);

module.exports = courseworkRouter;
