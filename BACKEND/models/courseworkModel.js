const { db } = require('../db');

// Check whether a lecturer is assigned to a course.
async function lecturerHasCourse(lecturerId, courseId) {
    const query = 'SELECT ID FROM COURSE_LECTURERS WHERE LECTURER_ID = ? AND COURSE_ID = ?';
    const [assignments] = await db.query(query, [lecturerId, courseId]);
    return assignments.length > 0;
}

// Check whether a student is enrolled on a course.
async function studentHasCourse(studentId, courseId) {
    const query = 'SELECT ID FROM ENROLMENTS WHERE STUDENT_ID = ? AND COURSE_ID = ?';
    const [enrolments] = await db.query(query, [studentId, courseId]);
    return enrolments.length > 0;
}

// Save published coursework.
async function createCoursework(courseId, lecturerId, title, instructions, deadline) {
    const query = `
        INSERT INTO COURSEWORK (COURSE_ID, LECTURER_ID, TITLE, INSTRUCTIONS, DEADLINE)
        VALUES (?, ?, ?, ?, ?)
    `;
    const values = [courseId, lecturerId, title, instructions, deadline];
    const [result] = await db.query(query, values);
    return result.insertId;
}

// Find the published coursework in one course.
async function getCourseworkByCourse(courseId) {
    const query = `
        SELECT ID, COURSE_ID, LECTURER_ID, TITLE, INSTRUCTIONS, DATE_FORMAT(DEADLINE, '%Y-%m-%dT%H:%i:%sZ') AS DEADLINE, CREATED_AT
        FROM COURSEWORK
        WHERE COURSE_ID = ?
        ORDER BY DEADLINE
    `;
    const [coursework] = await db.query(query, [courseId]);
    return coursework;
}

// Delete coursework only from a course assigned to the lecturer.
async function deleteCoursework(courseworkId, lecturerId) {
    const query = `DELETE FROM COURSEWORK WHERE ID = ? AND COURSE_ID IN
        (SELECT COURSE_ID FROM COURSE_LECTURERS WHERE LECTURER_ID = ?)`;
    const [result] = await db.query(query, [courseworkId, lecturerId]);
    return result.affectedRows;
}

// Update coursework written by the lecturer for an assigned course.
async function updateCoursework(courseworkId, lecturerId, title, instructions, deadline) {
    const query = `UPDATE COURSEWORK SET TITLE = ?, INSTRUCTIONS = ?, DEADLINE = ?
        WHERE ID = ? AND LECTURER_ID = ? AND COURSE_ID IN
        (SELECT COURSE_ID FROM COURSE_LECTURERS WHERE LECTURER_ID = ?)`;
    const [result] = await db.query(query, [title, instructions, deadline, courseworkId, lecturerId, lecturerId]);
    return result.affectedRows;
}

module.exports = {
    lecturerHasCourse,
    studentHasCourse,
    createCoursework,
    getCourseworkByCourse,
    deleteCoursework,
    updateCoursework
};
