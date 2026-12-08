const { db } = require('../db');

// Find a student's current submission for one coursework item.
const findSubmission = async (courseworkId, studentId) => {
    const query = 'SELECT * FROM SUBMISSIONS WHERE COURSEWORK_ID = ? AND STUDENT_ID = ?';
    const [submissions] = await db.query(query, [courseworkId, studentId]);
    return submissions[0];
};

// Save the details of a new submission.
const createSubmission = async (courseworkId, studentId, originalFilename, storedFilename, fileSize) => {
    const query = `
        INSERT INTO SUBMISSIONS (COURSEWORK_ID, STUDENT_ID, ORIGINAL_FILENAME, STORED_FILENAME, FILE_SIZE)
        VALUES (?, ?, ?, ?, ?)
    `;
    const values = [courseworkId, studentId, originalFilename, storedFilename, fileSize];
    const [result] = await db.query(query, values);
    return result.insertId;
};

// Replace the saved file details and update the submission time.
const replaceSubmission = async (courseworkId, studentId, originalFilename, storedFilename, fileSize) => {
    const query = `
        UPDATE SUBMISSIONS
        SET ORIGINAL_FILENAME = ?, STORED_FILENAME = ?, FILE_SIZE = ?, SUBMITTED_AT = CURRENT_TIMESTAMP
        WHERE COURSEWORK_ID = ? AND STUDENT_ID = ?
    `;
    const values = [originalFilename, storedFilename, fileSize, courseworkId, studentId];
    const [result] = await db.query(query, values);
    return result.affectedRows;
};

// Find the submitted files for one coursework item.
const getCourseworkSubmissions = async (courseworkId) => {
    const query = `
        SELECT SUBMISSIONS.ID, SUBMISSIONS.STUDENT_ID, USERS.USERNAME,
               SUBMISSIONS.ORIGINAL_FILENAME, SUBMISSIONS.FILE_SIZE, SUBMISSIONS.SUBMITTED_AT
        FROM SUBMISSIONS
        JOIN USERS ON SUBMISSIONS.STUDENT_ID = USERS.ID
        WHERE SUBMISSIONS.COURSEWORK_ID = ?
        ORDER BY SUBMISSIONS.SUBMITTED_AT
    `;
    const [submissions] = await db.query(query, [courseworkId]);
    return submissions;
};

module.exports = { findSubmission, createSubmission, replaceSubmission, getCourseworkSubmissions };
