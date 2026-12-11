const { db } = require('../db');

// Find coursework for a student who is enrolled in its course.
async function findStudentCoursework(courseworkId, studentId) {
    const query = `
        SELECT COURSEWORK.ID, DATE_FORMAT(COURSEWORK.DEADLINE, '%Y-%m-%dT%H:%i:%sZ') AS DEADLINE
        FROM COURSEWORK
        JOIN ENROLMENTS ON COURSEWORK.COURSE_ID = ENROLMENTS.COURSE_ID
        WHERE COURSEWORK.ID = ? AND ENROLMENTS.STUDENT_ID = ?
    `;
    const [coursework] = await db.query(query, [courseworkId, studentId]);
    return coursework[0];
}

// Find a student's existing submission.
async function findSubmission(courseworkId, studentId) {
    const query = 'SELECT ID FROM TEXT_SUBMISSIONS WHERE COURSEWORK_ID = ? AND STUDENT_ID = ?';
    const [submissions] = await db.query(query, [courseworkId, studentId]);
    return submissions[0];
}

// Save a new text submission.
async function createSubmission(courseworkId, studentId, answer) {
    const query = 'INSERT INTO TEXT_SUBMISSIONS (COURSEWORK_ID, STUDENT_ID, ANSWER) VALUES (?, ?, ?)';
    await db.query(query, [courseworkId, studentId, answer]);
}

// Replace the student's previous answer.
async function updateSubmission(courseworkId, studentId, answer) {
    const query = `UPDATE TEXT_SUBMISSIONS SET ANSWER = ?, SUBMITTED_AT = CURRENT_TIMESTAMP
                   WHERE COURSEWORK_ID = ? AND STUDENT_ID = ?`;
    await db.query(query, [answer, courseworkId, studentId]);
}

// Check that the lecturer is assigned to the coursework's course.
async function lecturerCanView(courseworkId, lecturerId) {
    const query = `
        SELECT COURSEWORK.ID FROM COURSEWORK
        JOIN COURSE_LECTURERS ON COURSEWORK.COURSE_ID = COURSE_LECTURERS.COURSE_ID
        WHERE COURSEWORK.ID = ? AND COURSE_LECTURERS.LECTURER_ID = ?
    `;
    const [coursework] = await db.query(query, [courseworkId, lecturerId]);
    return coursework.length > 0;
}

// Find text submissions for one coursework item.
async function getSubmissions(courseworkId) {
    const query = `
        SELECT TEXT_SUBMISSIONS.ID, USERS.USERNAME, TEXT_SUBMISSIONS.ANSWER, TEXT_SUBMISSIONS.SUBMITTED_AT
        FROM TEXT_SUBMISSIONS
        JOIN USERS ON TEXT_SUBMISSIONS.STUDENT_ID = USERS.ID
        WHERE TEXT_SUBMISSIONS.COURSEWORK_ID = ?
        ORDER BY TEXT_SUBMISSIONS.SUBMITTED_AT
    `;
    const [submissions] = await db.query(query, [courseworkId]);
    return submissions;
}

module.exports = { findStudentCoursework, findSubmission, createSubmission, updateSubmission, lecturerCanView, getSubmissions };
