const { db } = require('../db');

// Find a student account by ID.
const findStudent = async (studentId) => {
    const query = "SELECT ID FROM USERS WHERE ID = ? AND ROLE = 'student'";
    const [students] = await db.query(query, [studentId]);
    return students[0];
};

// Find a course by ID.
const findCourse = async (courseId) => {
    const [courses] = await db.query('SELECT ID FROM COURSES WHERE ID = ?', [courseId]);
    return courses[0];
};

// Save the connection between a student and a course.
const addEnrolment = async (studentId, courseId) => {
    const query = 'INSERT INTO ENROLMENTS (STUDENT_ID, COURSE_ID) VALUES (?, ?)';
    const [result] = await db.query(query, [studentId, courseId]);
    return result.insertId;
};

// Remove a student's enrolment from a course.
const removeEnrolment = async (studentId, courseId) => {
    const query = 'DELETE FROM ENROLMENTS WHERE STUDENT_ID = ? AND COURSE_ID = ?';
    const [result] = await db.query(query, [studentId, courseId]);
    return result.affectedRows;
};

// Find the courses belonging to the signed-in student.
const getStudentCourses = async (studentId) => {
    const query = `
        SELECT COURSES.ID, COURSES.NAME
        FROM COURSES
        JOIN ENROLMENTS ON COURSES.ID = ENROLMENTS.COURSE_ID
        WHERE ENROLMENTS.STUDENT_ID = ?
        ORDER BY COURSES.NAME
    `;
    const [courses] = await db.query(query, [studentId]);
    return courses;
};

module.exports = { findStudent, findCourse, addEnrolment, removeEnrolment, getStudentCourses };
