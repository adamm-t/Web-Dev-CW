const express = require('express');
const multer = require('multer');
const { verifyToken } = require('../middlewares/authMiddlewares');
const { checkStudentAccess, uploadSubmission, getSubmissions, downloadSubmission } = require('../controllers/submissionController');
const submissionRouter = express.Router();

// Keep one uploaded file in memory and limit its size to 4.5 MB.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4500000, files: 1, fields: 0, parts: 1 } });

// Report invalid uploads without showing server errors.
const receiveFile = (req, res, next) => {
    upload.single('file')(req, res, (error) => {
        if (error) {
            return res.status(400).json({ message: 'Upload one file no larger than 4.5 MB' });
        }
        next();
    });
};

// Require sign-in before accessing any submission route.
submissionRouter.use(verifyToken);
submissionRouter.post('/coursework/:courseworkId', checkStudentAccess, receiveFile, uploadSubmission);
submissionRouter.get('/coursework/:courseworkId', getSubmissions);
submissionRouter.get('/:submissionId/download', downloadSubmission);

module.exports = submissionRouter;
