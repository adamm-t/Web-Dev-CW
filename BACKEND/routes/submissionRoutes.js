const express = require('express');
const { verifyToken } = require('../middlewares/authMiddlewares');
const { submitAnswer, getSubmissions } = require('../controllers/submissionController');
const submissionRouter = express.Router();

// Students and lecturers must be signed in.
submissionRouter.use(verifyToken);
submissionRouter.post('/coursework/:courseworkId', express.text({ type: 'text/plain', limit: '50kb' }), submitAnswer);
submissionRouter.get('/coursework/:courseworkId', getSubmissions);

module.exports = submissionRouter;
