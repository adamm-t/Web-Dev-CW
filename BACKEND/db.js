const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
dotenv.config();

const db = mysql.createPool({
    host: "localhost",
    port: 3306,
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

module.exports = {
    db,
    createUserTable,
    createCourseTable
};
