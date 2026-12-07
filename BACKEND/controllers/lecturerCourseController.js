const lecturerCourseModel = require('../models/lecturerCourseModel');

// Check that an ID is a positive whole number.
const validId = (value) => {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0;
};

// Let an administrator assign a lecturer to a course.
const createAssignment = async (req, res) => {
    const { lecturerId, courseId } = req.body;

    if (!validId(lecturerId) || !validId(courseId)) {
        return res.status(400).json({ message: 'Enter a valid lecturer ID and course ID' });
    }

    try {
        const lecturer = await lecturerCourseModel.findLecturer(lecturerId);
        if (!lecturer) {
            return res.status(404).json({ message: 'Lecturer not found' });
        }

        const course = await lecturerCourseModel.findCourse(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const id = await lecturerCourseModel.assignLecturer(lecturerId, courseId);
        return res.status(201).json({ message: 'Lecturer assigned', id });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Lecturer is already assigned to this course' });
        }
        return res.status(500).json({ message: 'Database error' });
    }
};

// Let an administrator remove a lecturer from a course.
const deleteAssignment = async (req, res) => {
    const { lecturerId, courseId } = req.params;

    if (!validId(lecturerId) || !validId(courseId)) {
        return res.status(400).json({ message: 'Enter a valid lecturer ID and course ID' });
    }

    try {
        const deleted = await lecturerCourseModel.removeAssignment(lecturerId, courseId);
        if (deleted === 0) {
            return res.status(404).json({ message: 'Assignment not found' });
        }
        return res.status(200).json({ message: 'Lecturer assignment removed' });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

// Show a lecturer only their own assigned courses.
const getMyCourses = async (req, res) => {
    if (req.user.role !== 'lecturer') {
        return res.status(403).json({ message: 'Access denied: lecturers only' });
    }

    try {
        const courses = await lecturerCourseModel.getLecturerCourses(req.user.id);
        return res.status(200).json({ data: courses });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

module.exports = { createAssignment, deleteAssignment, getMyCourses };
