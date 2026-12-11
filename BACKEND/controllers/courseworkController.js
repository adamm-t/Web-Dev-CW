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
    if (typeof instructions !== 'string' || !instructions.trim() || instructions.trim().length > 10000) {
        return res.status(400).json({ message: 'Enter valid coursework instructions' });
    }
    if (type !== 'assignment' && type !== 'project') {
        return res.status(400).json({ message: 'Type must be assignment or project' });
    }

    // Accept deadlines in UTC, such as 2027-01-31T12:00:00Z.
    if (typeof deadline !== 'string' || !deadline.endsWith('Z')) {
        return res.status(400).json({ message: 'Enter a UTC deadline ending with Z' });
    }
    const date = new Date(deadline);
    if (isNaN(date.getTime()) || date.getTime() <= Date.now()) {
        return res.status(400).json({ message: 'Enter a valid future deadline' });
    }

    try {
        const assigned = await courseworkModel.lecturerHasCourse(req.user.id, courseId);
        if (!assigned) {
            return res.status(403).json({ message: 'You are not assigned to this course' });
        }

        const sqlDeadline = date.toISOString().slice(0, 19).replace('T', ' ');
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

// Let lecturers remove coursework from their assigned courses.
async function deleteCoursework(req, res) {
    if (req.user.role !== 'lecturer') {
        return res.status(403).json({ message: 'Access denied: lecturers only' });
    }
    if (!validCourseId(req.params.id)) {
        return res.status(400).json({ message: 'Enter a valid coursework ID' });
    }
    try {
        const deleted = await courseworkModel.deleteCoursework(req.params.id, req.user.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Coursework not found or access denied' });
        }
        return res.status(200).json({ message: 'Coursework removed' });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
}

// Let a lecturer edit coursework they wrote for an assigned course.
async function updateCoursework(req, res) {
    if (req.user.role !== 'lecturer') {
        return res.status(403).json({ message: 'Access denied: lecturers only' });
    }
    if (!validCourseId(req.params.id)) {
        return res.status(400).json({ message: 'Enter a valid coursework ID' });
    }

    const { title, instructions, deadline } = req.body || {};
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 150) {
        return res.status(400).json({ message: 'Enter a title of up to 150 characters' });
    }
    if (typeof instructions !== 'string' || !instructions.trim() || instructions.trim().length > 10000) {
        return res.status(400).json({ message: 'Enter valid coursework instructions' });
    }
    if (typeof deadline !== 'string' || !deadline.endsWith('Z')) {
        return res.status(400).json({ message: 'Enter a valid deadline' });
    }
    const date = new Date(deadline);
    if (isNaN(date.getTime())) {
        return res.status(400).json({ message: 'Enter a valid deadline' });
    }

    try {
        const sqlDeadline = date.toISOString().slice(0, 19).replace('T', ' ');
        const updated = await courseworkModel.updateCoursework(req.params.id, req.user.id, title.trim(), instructions.trim(), sqlDeadline);
        if (!updated) {
            return res.status(404).json({ message: 'Coursework not found or access denied' });
        }
        return res.status(200).json({ message: 'Coursework updated' });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
}

module.exports = { publishCoursework, getCourseworkByCourse, getMyCoursework, deleteCoursework, updateCoursework };
