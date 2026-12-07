const enrolmentModel = require('../models/enrolmentModel');

// Check that an ID is a positive whole number.
const validId = (value) => {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0;
};

// Let an administrator enrol a student on a course.
const createEnrolment = async (req, res) => {
    const { studentId, courseId } = req.body;

    if (!validId(studentId) || !validId(courseId)) {
        return res.status(400).json({ message: 'Enter a valid student ID and course ID' });
    }

    try {
        const student = await enrolmentModel.findStudent(studentId);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const course = await enrolmentModel.findCourse(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const id = await enrolmentModel.addEnrolment(studentId, courseId);
        return res.status(201).json({ message: 'Student enrolled', id });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Student is already enrolled on this course' });
        }
        return res.status(500).json({ message: 'Database error' });
    }
};

// Let an administrator remove a student's enrolment.
const deleteEnrolment = async (req, res) => {
    const { studentId, courseId } = req.params;

    if (!validId(studentId) || !validId(courseId)) {
        return res.status(400).json({ message: 'Enter a valid student ID and course ID' });
    }

    try {
        const deleted = await enrolmentModel.removeEnrolment(studentId, courseId);
        if (deleted === 0) {
            return res.status(404).json({ message: 'Enrolment not found' });
        }
        return res.status(200).json({ message: 'Enrolment removed' });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

// Show a student only their own enrolled courses.
const getMyCourses = async (req, res) => {
    if (req.user.role !== 'student') {
        return res.status(403).json({ message: 'Access denied: students only' });
    }

    try {
        const courses = await enrolmentModel.getStudentCourses(req.user.id);
        return res.status(200).json({ data: courses });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

module.exports = { createEnrolment, deleteEnrolment, getMyCourses };
