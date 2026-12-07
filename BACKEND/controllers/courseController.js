const courseModel = require('../models/courseModel');

// Show the administrator all courses.
const getCourses = async (req, res) => {
    try {
        const courses = await courseModel.getCourses();
        return res.status(200).json({ data: courses });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

// Check the name and create a course.
const createCourse = async (req, res) => {
    const { name } = req.body;

    if (typeof name !== 'string' || !name.trim() || name.trim().length > 150) {
        return res.status(400).json({ message: 'Enter a course name of up to 150 characters' });
    }

    try {
        const courseName = name.trim();
        const id = await courseModel.addCourse(courseName);
        return res.status(201).json({ message: 'Course created', course: { id, name: courseName } });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Course already exists' });
        }
        return res.status(500).json({ message: 'Database error' });
    }
};

// Remove a course using its ID.
const deleteCourse = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ message: 'Enter a valid course ID' });
    }

    try {
        const deleted = await courseModel.removeCourse(id);
        if (deleted === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }
        return res.status(200).json({ message: 'Course removed' });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

module.exports = { getCourses, createCourse, deleteCourse };
