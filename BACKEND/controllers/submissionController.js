const submissionModel = require('../models/submissionModel');

// Let an enrolled student submit or replace an answer before the deadline.
const submitAnswer = async (req, res) => {
    if (req.user.role !== 'student') {
        return res.status(403).json({ message: 'Access denied: students only' });
    }

    const courseworkId = Number(req.params.courseworkId);
    const answer = req.body;
    const fileName = req.get('X-File-Name');
    if (!Number.isInteger(courseworkId) || courseworkId < 1) {
        return res.status(400).json({ message: 'Enter a valid coursework ID' });
    }
    if (!fileName || fileName.length > 255 || !fileName.toLowerCase().endsWith('.txt')) {
        return res.status(400).json({ message: 'Choose a .txt file' });
    }
    if (typeof answer !== 'string' || !answer.trim()) {
        return res.status(400).json({ message: 'The file must contain text' });
    }

    try {
        // Check enrolment and the deadline before saving.
        const coursework = await submissionModel.findStudentCoursework(courseworkId, req.user.id);
        if (!coursework) {
            return res.status(403).json({ message: 'You do not have access to this coursework' });
        }
        if (new Date(coursework.DEADLINE).getTime() <= Date.now()) {
            return res.status(403).json({ message: 'The deadline has passed' });
        }

        // Replace the answer if a submission already exists.
        const existing = await submissionModel.findSubmission(courseworkId, req.user.id);
        if (existing) {
            await submissionModel.updateSubmission(courseworkId, req.user.id, fileName, answer);
            return res.status(200).json({ message: 'Submission updated' });
        }
        await submissionModel.createSubmission(courseworkId, req.user.id, fileName, answer);
        return res.status(201).json({ message: 'Submission saved' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'A submission already exists. Please try again.' });
        }
        return res.status(500).json({ message: 'Database error' });
    }
};

// Let an assigned lecturer view the students' answers.
const getSubmissions = async (req, res) => {
    if (req.user.role !== 'lecturer') {
        return res.status(403).json({ message: 'Access denied: lecturers only' });
    }
    const courseworkId = Number(req.params.courseworkId);
    if (!Number.isInteger(courseworkId) || courseworkId < 1) {
        return res.status(400).json({ message: 'Enter a valid coursework ID' });
    }
    try {
        const allowed = await submissionModel.lecturerCanView(courseworkId, req.user.id);
        if (!allowed) {
            return res.status(403).json({ message: 'You do not have access to this coursework' });
        }
        const submissions = await submissionModel.getSubmissions(courseworkId);
        return res.status(200).json({ data: submissions });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

module.exports = { submitAnswer, getSubmissions };
