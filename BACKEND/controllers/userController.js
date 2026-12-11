const { db } = require('../db');
const bcrypt = require('bcrypt');
const { validateEmail, validateStudentEmail, validatePassword } = require('../utils/validators');

// Check the name, email and role before saving an account.
const validateUser = (username, email, role) => {
    if (typeof username !== 'string' || !username.trim()) {
        return 'Name is required';
    }
    if (typeof email !== 'string' || !email.trim()) {
        return 'Email is required';
    }
    if (role !== 'student' && role !== 'lecturer' && role !== 'admin') {
        return 'Invalid role';
    }
    if (role === 'student') {
        return validateStudentEmail(email);
    }

    // Lecturers and administrators must also use the university domain.
    const emailError = validateEmail(email.trim());
    if (emailError) return emailError;
    if (!email.trim().toLowerCase().endsWith('@abc.edu.eg')) {
        return 'Use an @abc.edu.eg email address';
    }
    return null;
};

// Show users without sending their password hashes.
const retrieveAllUsers = async (req, res) => {
    try {
        const query = 'SELECT ID, USERNAME, EMAIL, ROLE FROM USERS';
        const [users] = await db.query(query);
        return res.status(200).json({
            status: 'success',
            results: users.length,
            data: users
        });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

// Let an administrator create a user.
const createUser = async (req, res) => {
    const { username, email, password, role } = req.body;
    const userError = validateUser(username, email, role);
    const passwordError = validatePassword(password);

    if (userError || passwordError) {
        return res.status(400).json({ message: userError || passwordError });
    }

    try {
        // Hash the password before storing it.
        const hashedPassword = await bcrypt.hash(password, 12);
        const query = 'INSERT INTO USERS (USERNAME, EMAIL, PASSWORD, ROLE) VALUES (?, ?, ?, ?)';
        const values = [username.trim(), email.trim().toLowerCase(), hashedPassword, role];
        const [result] = await db.query(query, values);

        // Return the new user's details without the password hash.
        const findQuery = 'SELECT ID, USERNAME, EMAIL, ROLE FROM USERS WHERE ID = ?';
        const [users] = await db.query(findQuery, [result.insertId]);
        return res.status(201).json({ message: 'User created successfully', data: users[0] });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Email already exists' });
        }
        return res.status(500).json({ message: 'Database error' });
    }
};

// Find one user without sending their password hash.
const retrieveUserById = async (req, res) => {
    try {
        const query = 'SELECT ID, USERNAME, EMAIL, ROLE FROM USERS WHERE ID = ?';
        const [users] = await db.query(query, [req.params.id]);

        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json({ status: 'success', data: users[0] });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

// Update only the details supplied by the administrator.
const updateUserById = async (req, res) => {
    const { username, email, password, role } = req.body;

    if (username === undefined && email === undefined && password === undefined && role === undefined) {
        return res.status(400).json({ message: 'Please provide at least one field to update' });
    }

    try {
        // Find the current account so unchanged details can be kept.
        const findQuery = 'SELECT ID, USERNAME, EMAIL, ROLE, PASSWORD FROM USERS WHERE ID = ?';
        const [users] = await db.query(findQuery, [req.params.id]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const currentUser = users[0];
        let newName = currentUser.USERNAME;
        let newEmail = currentUser.EMAIL;
        let newRole = currentUser.ROLE;
        let hashedPassword = currentUser.PASSWORD;

        if (username !== undefined) newName = username;
        if (email !== undefined) newEmail = email;
        if (role !== undefined) newRole = role;

        const userError = validateUser(newName, newEmail, newRole);
        if (userError) {
            return res.status(400).json({ message: userError });
        }

        // Only hash a password when a new one was supplied.
        if (password !== undefined) {
            const passwordError = validatePassword(password);
            if (passwordError) {
                return res.status(400).json({ message: passwordError });
            }
            hashedPassword = await bcrypt.hash(password, 12);
        }

        // Placeholders keep input separate from the SQL command.
        const updateQuery = 'UPDATE USERS SET USERNAME = ?, EMAIL = ?, PASSWORD = ?, ROLE = ? WHERE ID = ?';
        const values = [newName.trim(), newEmail.trim().toLowerCase(), hashedPassword, newRole, req.params.id];
        await db.query(updateQuery, values);

        const safeQuery = 'SELECT ID, USERNAME, EMAIL, ROLE FROM USERS WHERE ID = ?';
        const [updatedUsers] = await db.query(safeQuery, [req.params.id]);
        return res.status(200).json({ message: 'User updated successfully', data: updatedUsers[0] });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Email already exists' });
        }
        return res.status(500).json({ message: 'Database error' });
    }
};

// Delete a user using their ID.
const deleteUserById = async (req, res) => {
    try {
        const query = 'DELETE FROM USERS WHERE ID = ?';
        const [result] = await db.query(query, [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Database error' });
    }
};

module.exports = {
    retrieveAllUsers,
    createUser,
    retrieveUserById,
    updateUserById,
    deleteUserById
};
