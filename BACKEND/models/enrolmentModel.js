const { db } = require('../db');

// Find a student account by ID.
async function findStudent(studentId) {
    const query = "SELECT ID FROM USERS WHERE ID = ? AND ROLE = 'student'";
    const [students] = await db.query(query, [studentId]);
    return students[0];
}

// Find a course by ID.
async function findCourse(courseId) {
    const [courses] = await db.query('SELECT ID FROM COURSES WHERE ID = ?', [courseId]);
    return courses[0];
}

// Save the connection between a student and a course.
async function addEnrolment(studentId, courseId) {
    const query = 'INSERT INTO ENROLMENTS (STUDENT_ID, COURSE_ID) VALUES (?, ?)';
    const [result] = await db.query(query, [studentId, courseId]);
    return result.insertId;
}

// Remove a student's enrolment from a course.
async function removeEnrolment(studentId, courseId) {
    const query = 'DELETE FROM ENROLMENTS WHERE STUDENT_ID = ? AND COURSE_ID = ?';
    const [result] = await db.query(query, [studentId, courseId]);
    return result.affectedRows;
}

// Find the courses belonging to the signed-in student.
async function getStudentCourses(studentId) {
    const query = `
        SELECT COURSES.ID, COURSES.NAME
        FROM COURSES
        JOIN ENROLMENTS ON COURSES.ID = ENROLMENTS.COURSE_ID
        WHERE ENROLMENTS.STUDENT_ID = ?
        ORDER BY COURSES.NAME
    `;
    const [courses] = await db.query(query, [studentId]);
    return courses;
}

module.exports = { findStudent, findCourse, addEnrolment, removeEnrolment, getStudentCourses };
