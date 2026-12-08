const { db } = require('../db');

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

// Find coursework that an enrolled student can submit to.
const findStudentCoursework = async (courseworkId, studentId) => {
    const query = `
        SELECT COURSEWORK.ID, COURSEWORK.DEADLINE > UTC_TIMESTAMP() AS IS_OPEN
        FROM COURSEWORK
        JOIN ENROLMENTS ON ENROLMENTS.COURSE_ID = COURSEWORK.COURSE_ID
        WHERE COURSEWORK.ID = ? AND ENROLMENTS.STUDENT_ID = ?
    `;
    const [rows] = await db.query(query, [courseworkId, studentId]);
    return rows[0];
};

// Save or replace a submission after checking access and the deadline again.
const saveSubmission = async (courseworkId, studentId, originalFilename, storedFilename, fileSize) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const accessQuery = `
            SELECT COURSEWORK.ID, COURSEWORK.DEADLINE > UTC_TIMESTAMP() AS IS_OPEN
            FROM COURSEWORK
            JOIN ENROLMENTS ON ENROLMENTS.COURSE_ID = COURSEWORK.COURSE_ID
            WHERE COURSEWORK.ID = ? AND ENROLMENTS.STUDENT_ID = ?
            FOR UPDATE
        `;
        const [coursework] = await connection.query(accessQuery, [courseworkId, studentId]);
        if (coursework.length === 0 || !coursework[0].IS_OPEN) {
            await connection.rollback();
            return null;
        }

        const findQuery = 'SELECT ID, STORED_FILENAME FROM SUBMISSIONS WHERE COURSEWORK_ID = ? AND STUDENT_ID = ? FOR UPDATE';
        const [existing] = await connection.query(findQuery, [courseworkId, studentId]);
        let oldFilename = null;
        if (existing.length > 0) {
            oldFilename = existing[0].STORED_FILENAME;
            const updateQuery = `UPDATE SUBMISSIONS SET ORIGINAL_FILENAME = ?, STORED_FILENAME = ?, FILE_SIZE = ?,
                SUBMITTED_AT = CURRENT_TIMESTAMP WHERE ID = ?`;
            await connection.query(updateQuery, [originalFilename, storedFilename, fileSize, existing[0].ID]);
        } else {
            const insertQuery = `INSERT INTO SUBMISSIONS
                (COURSEWORK_ID, STUDENT_ID, ORIGINAL_FILENAME, STORED_FILENAME, FILE_SIZE) VALUES (?, ?, ?, ?, ?)`;
            await connection.query(insertQuery, [courseworkId, studentId, originalFilename, storedFilename, fileSize]);
        }
        await connection.commit();
        return { oldFilename };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// Check whether a lecturer teaches the course containing this coursework.
const lecturerCanView = async (courseworkId, lecturerId) => {
    const query = `
        SELECT COURSEWORK.ID FROM COURSEWORK
        JOIN COURSE_LECTURERS ON COURSE_LECTURERS.COURSE_ID = COURSEWORK.COURSE_ID
        WHERE COURSEWORK.ID = ? AND COURSE_LECTURERS.LECTURER_ID = ?
    `;
    const [rows] = await db.query(query, [courseworkId, lecturerId]);
    return rows.length > 0;
};

// Find a file only if the lecturer is assigned to its course.
const findLecturerFile = async (submissionId, lecturerId) => {
    const query = `
        SELECT SUBMISSIONS.ORIGINAL_FILENAME, SUBMISSIONS.STORED_FILENAME
        FROM SUBMISSIONS
        JOIN COURSEWORK ON COURSEWORK.ID = SUBMISSIONS.COURSEWORK_ID
        JOIN COURSE_LECTURERS ON COURSE_LECTURERS.COURSE_ID = COURSEWORK.COURSE_ID
        WHERE SUBMISSIONS.ID = ? AND COURSE_LECTURERS.LECTURER_ID = ?
    `;
    const [rows] = await db.query(query, [submissionId, lecturerId]);
    return rows[0];
};

module.exports = {
    getCourseworkSubmissions,
    findStudentCoursework,
    saveSubmission,
    lecturerCanView,
    findLecturerFile
};
