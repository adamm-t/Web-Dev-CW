const mysql = require("mysql2/promise");

const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
}); // configs

// Create User Table
const createUserTable = `CREATE TABLE IF NOT EXISTS USERS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USERNAME VARCHAR(255) NOT NULL,
        EMAIL VARCHAR(255) UNIQUE NOT NULL,
        PASSWORD VARCHAR(255) NOT NULL,
        ROLE ENUM('student', 'lecturer', 'admin') NOT NULL DEFAULT 'student'
    );
`;

// Create the courses table if it does not exist yet.
const createCourseTable = `CREATE TABLE IF NOT EXISTS COURSES (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        NAME VARCHAR(150) NOT NULL UNIQUE
    );
`;

// Connect students to courses and prevent duplicate enrolments.
const createEnrolmentTable = `CREATE TABLE IF NOT EXISTS ENROLMENTS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        STUDENT_ID INT NOT NULL,
        COURSE_ID INT NOT NULL,
        UNIQUE (STUDENT_ID, COURSE_ID),
        FOREIGN KEY (STUDENT_ID) REFERENCES USERS(ID) ON DELETE CASCADE,
        FOREIGN KEY (COURSE_ID) REFERENCES COURSES(ID) ON DELETE CASCADE
    );
`;

// Connect lecturers to their courses and prevent duplicate assignments.
const createLecturerCourseTable = `CREATE TABLE IF NOT EXISTS COURSE_LECTURERS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        LECTURER_ID INT NOT NULL,
        COURSE_ID INT NOT NULL,
        UNIQUE (LECTURER_ID, COURSE_ID),
        FOREIGN KEY (LECTURER_ID) REFERENCES USERS(ID) ON DELETE CASCADE,
        FOREIGN KEY (COURSE_ID) REFERENCES COURSES(ID) ON DELETE CASCADE
    );
`;

// Save coursework published by lecturers for a course.
const createCourseworkTable = `CREATE TABLE IF NOT EXISTS COURSEWORK (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        COURSE_ID INT NOT NULL,
        LECTURER_ID INT NOT NULL,
        TITLE VARCHAR(150) NOT NULL,
        INSTRUCTIONS TEXT NOT NULL,
        TYPE ENUM('assignment', 'project') NOT NULL,
        DEADLINE DATETIME NOT NULL,
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (COURSE_ID) REFERENCES COURSES(ID) ON DELETE CASCADE,
        FOREIGN KEY (LECTURER_ID) REFERENCES USERS(ID)
    );
`;

// Store one text submission for each student and coursework item.
const createSubmissionTable = `CREATE TABLE IF NOT EXISTS TEXT_SUBMISSIONS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        COURSEWORK_ID INT NOT NULL,
        STUDENT_ID INT NOT NULL,
        FILE_NAME VARCHAR(255) NOT NULL,
        ANSWER TEXT NOT NULL,
        SUBMITTED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (COURSEWORK_ID, STUDENT_ID),
        FOREIGN KEY (COURSEWORK_ID) REFERENCES COURSEWORK(ID) ON DELETE CASCADE,
        FOREIGN KEY (STUDENT_ID) REFERENCES USERS(ID) ON DELETE CASCADE
    );
`;

// Keep a record of login results, IP addresses and times.
const createLoginLogTable = `CREATE TABLE IF NOT EXISTS LOGIN_LOGS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        RESULT ENUM('success', 'failure') NOT NULL,
        IP_ADDRESS VARCHAR(45) NOT NULL,
        LOGIN_TIME TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
`;

module.exports = {
    db,
    createUserTable,
    createCourseTable,
    createEnrolmentTable,
    createLecturerCourseTable,
    createCourseworkTable,
    createSubmissionTable,
    createLoginLogTable
};
