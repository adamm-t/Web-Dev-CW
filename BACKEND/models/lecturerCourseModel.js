const { db } = require('../db');

// Find a lecturer account by ID.
const findLecturer = async (lecturerId) => {
    const query = "SELECT ID FROM USERS WHERE ID = ? AND ROLE = 'lecturer'";
    const [lecturers] = await db.query(query, [lecturerId]);
    return lecturers[0];
};

// Find a course by ID.
const findCourse = async (courseId) => {
    const [courses] = await db.query('SELECT ID FROM COURSES WHERE ID = ?', [courseId]);
    return courses[0];
};

// Connect a lecturer to a course.
const assignLecturer = async (lecturerId, courseId) => {
    const query = 'INSERT INTO COURSE_LECTURERS (LECTURER_ID, COURSE_ID) VALUES (?, ?)';
    const [result] = await db.query(query, [lecturerId, courseId]);
    return result.insertId;
};

// Remove a lecturer's assignment to a course.
const removeAssignment = async (lecturerId, courseId) => {
    const query = 'DELETE FROM COURSE_LECTURERS WHERE LECTURER_ID = ? AND COURSE_ID = ?';
    const [result] = await db.query(query, [lecturerId, courseId]);
    return result.affectedRows;
};

// Find the courses assigned to a lecturer.
const getLecturerCourses = async (lecturerId) => {
    const query = `
        SELECT COURSES.ID, COURSES.NAME
        FROM COURSES
        JOIN COURSE_LECTURERS ON COURSES.ID = COURSE_LECTURERS.COURSE_ID
        WHERE COURSE_LECTURERS.LECTURER_ID = ?
        ORDER BY COURSES.NAME
    `;
    const [courses] = await db.query(query, [lecturerId]);
    return courses;
};

module.exports = { findLecturer, findCourse, assignLecturer, removeAssignment, getLecturerCourses };
