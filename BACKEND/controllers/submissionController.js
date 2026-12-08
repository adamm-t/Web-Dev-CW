const path = require('path');
const fs = require('fs/promises');
const { randomUUID } = require('crypto');
const submissionModel = require('../models/submissionModel');

// Keep uploaded files outside the public website folder.
const uploadFolder = path.join(__dirname, '..', 'uploads');

// Check that an ID is a positive whole number.
const validId = (value) => {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0;
};

// Check access before accepting an uploaded file.
const checkStudentAccess = async (req, res, next) => {
    if (req.user.role !== 'student') {
        return res.status(403).json({ message: 'Access denied: students only' });
    }
    if (!validId(req.params.courseworkId)) {
        return res.status(400).json({ message: 'Enter a valid coursework ID' });
    }
    try {
        const coursework = await submissionModel.findStudentCoursework(req.params.courseworkId, req.user.id);
        if (!coursework) {
            return res.status(403).json({ message: 'You do not have access to this coursework' });
        }
        if (!coursework.IS_OPEN) {
            return res.status(403).json({ message: 'The deadline has passed' });
        }
        next();
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

// Save a student's file or replace their previous submission.
const uploadSubmission = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'Choose a file to submit' });
    }

    // Check the extension and the first bytes of the file.
    const originalFilename = path.basename(req.file.originalname.replace(/\\/g, '/'));
    const extension = path.extname(originalFilename).toLowerCase();
    const firstBytes = req.file.buffer.subarray(0, 4).toString('hex');
    const zipHeaders = ['504b0304', '504b0506', '504b0708'];
    const isPdf = extension === '.pdf' && req.file.buffer.subarray(0, 5).toString() === '%PDF-';
    const isZipFile = extension === '.zip' || extension === '.docx';
    const isZip = isZipFile && zipHeaders.includes(firstBytes);
    if ((!isPdf && !isZip) || originalFilename.length > 255 || /[\x00-\x1f\x7f]/.test(originalFilename)) {
        return res.status(400).json({ message: 'Choose a valid PDF, DOCX or ZIP file' });
    }

    const storedFilename = randomUUID() + extension;
    const filePath = path.join(uploadFolder, storedFilename);
    let savedFile = false;
    try {
        await fs.mkdir(uploadFolder, { recursive: true });
        await fs.writeFile(filePath, req.file.buffer, { flag: 'wx' });
        savedFile = true;

        // Recheck enrolment and deadline while saving the database record.
        const result = await submissionModel.saveSubmission(
            req.params.courseworkId, req.user.id, originalFilename, storedFilename, req.file.size
        );
        if (!result) {
            await fs.unlink(filePath).catch(() => {});
            return res.status(403).json({ message: 'Coursework is closed or access was removed' });
        }

        // Remove the old file only after its replacement has been saved.
        if (result.oldFilename && /^[0-9a-f-]{36}\.(pdf|docx|zip)$/.test(result.oldFilename)) {
            await fs.unlink(path.join(uploadFolder, result.oldFilename)).catch(() => {});
        }
        return res.status(201).json({ message: 'Submission saved' });
    } catch (error) {
        if (savedFile) await fs.unlink(filePath).catch(() => {});
        return res.status(500).json({ message: 'Could not save submission' });
    }
};

// Show submissions only to a lecturer assigned to the course.
const getSubmissions = async (req, res) => {
    if (req.user.role !== 'lecturer') {
        return res.status(403).json({ message: 'Access denied: lecturers only' });
    }
    if (!validId(req.params.courseworkId)) {
        return res.status(400).json({ message: 'Enter a valid coursework ID' });
    }
    try {
        const allowed = await submissionModel.lecturerCanView(req.params.courseworkId, req.user.id);
        if (!allowed) {
            return res.status(403).json({ message: 'You do not have access to this coursework' });
        }
        const submissions = await submissionModel.getCourseworkSubmissions(req.params.courseworkId);
        return res.status(200).json({ data: submissions });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

// Let an assigned lecturer download a submitted file.
const downloadSubmission = async (req, res) => {
    if (req.user.role !== 'lecturer') {
        return res.status(403).json({ message: 'Access denied: lecturers only' });
    }
    if (!validId(req.params.submissionId)) {
        return res.status(400).json({ message: 'Enter a valid submission ID' });
    }
    try {
        const file = await submissionModel.findLecturerFile(req.params.submissionId, req.user.id);
        if (!file || !/^[0-9a-f-]{36}\.(pdf|docx|zip)$/.test(file.STORED_FILENAME)) {
            return res.status(404).json({ message: 'Submission not found' });
        }
        return res.download(path.join(uploadFolder, file.STORED_FILENAME), file.ORIGINAL_FILENAME, (error) => {
            if (error && !res.headersSent) res.status(404).json({ message: 'File not found' });
        });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

module.exports = { checkStudentAccess, uploadSubmission, getSubmissions, downloadSubmission };
