const { db } = require('../db');

// Get the list of courses.
const getCourses = async () => {
    const [courses] = await db.query('SELECT ID, NAME FROM COURSES ORDER BY NAME');
    return courses;
};

// Add a course using a SQL placeholder.
const addCourse = async (name) => {
    const [result] = await db.query('INSERT INTO COURSES (NAME) VALUES (?)', [name]);
    return result.insertId;
};

// Remove a course by its ID.
const removeCourse = async (id) => {
    const [result] = await db.query('DELETE FROM COURSES WHERE ID = ?', [id]);
    return result.affectedRows;
};

module.exports = { getCourses, addCourse, removeCourse };
