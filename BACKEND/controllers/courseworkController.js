const courseworkModel = require('../models/courseworkModel');

// Check that a course ID is a positive whole number.
const validCourseId = (value) => {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0;
};

// Publish coursework for a course the lecturer teaches.
const publishCoursework = async (req, res) => {
    if (req.user.role !== 'lecturer') {
        return res.status(403).json({ message: 'Access denied: lecturers only' });
    }

    const { courseId, title, instructions, type, deadline } = req.body || {};
    if (!validCourseId(courseId)) {
        return res.status(400).json({ message: 'Enter a valid course ID' });
    }
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 150) {
        return res.status(400).json({ message: 'Enter a title of up to 150 characters' });
    }
    if (typeof instructions !== 'string' || !instructions.trim() || Buffer.byteLength(instructions.trim(), 'utf8') > 65535) {
        return res.status(400).json({ message: 'Enter valid coursework instructions' });
    }
    if (type !== 'assignment' && type !== 'project') {
        return res.status(400).json({ message: 'Type must be assignment or project' });
    }

    // Use UTC so the saved deadline has one clear time zone.
    if (typeof deadline !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(deadline)) {
        return res.status(400).json({ message: 'Use a UTC deadline such as 2027-01-31T12:00:00Z' });
    }
    const date = new Date(deadline);
    if (Number.isNaN(date.getTime()) || date.toISOString() !== deadline.replace('Z', '.000Z') || date.getTime() <= Date.now()) {
        return res.status(400).json({ message: 'Enter a valid future deadline' });
    }

    try {
        const assigned = await courseworkModel.lecturerHasCourse(req.user.id, courseId);
        if (!assigned) {
            return res.status(403).json({ message: 'You are not assigned to this course' });
        }

        const sqlDeadline = deadline.replace('T', ' ').replace('Z', '');
        const id = await courseworkModel.createCoursework(
            courseId, req.user.id, title.trim(), instructions.trim(), type, sqlDeadline
        );
        return res.status(201).json({ message: 'Coursework published', id });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

// Show published coursework to students and lecturers with course access.
const getCourseworkByCourse = async (req, res) => {
    const courseId = req.params.courseId;
    if (!validCourseId(courseId)) {
        return res.status(400).json({ message: 'Enter a valid course ID' });
    }

    try {
        let hasAccess = false;
        if (req.user.role === 'student') {
            hasAccess = await courseworkModel.studentHasCourse(req.user.id, courseId);
        } else if (req.user.role === 'lecturer') {
            hasAccess = await courseworkModel.lecturerHasCourse(req.user.id, courseId);
        }

        if (!hasAccess) {
            return res.status(403).json({ message: 'You do not have access to this course' });
        }
        const coursework = await courseworkModel.getCourseworkByCourse(courseId);
        return res.status(200).json({ data: coursework });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

// Show a lecturer the coursework they published in their assigned courses.
const getMyCoursework = async (req, res) => {
    if (req.user.role !== 'lecturer') {
        return res.status(403).json({ message: 'Access denied: lecturers only' });
    }

    try {
        const coursework = await courseworkModel.getLecturerCoursework(req.user.id);
        return res.status(200).json({ data: coursework });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

module.exports = { publishCoursework, getCourseworkByCourse, getMyCoursework };
