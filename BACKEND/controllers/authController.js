const bcrypt = require('bcrypt');
const { db } = require('../db');
const { sanitizeInput, validateStudentEmail, validatePassword } = require('../utils/validators');
const signToken = require('../utils/signToken');

// Hosted websites use HTTPS, so their login cookies must be secure.
const secureCookie = process.env.NODE_ENV === 'production';

// Register a student using their name, university email and password.
async function registerUser(req, res) {
    const { username, email, password } = req.body || {};
    let name = '';
    if (typeof username === 'string') {
        name = username.trim();
    }
    const cleanEmail = sanitizeInput(email);

    if (!name) {
        return res.status(400).json({ message: 'Name is required' });
    }
    const emailError = validateStudentEmail(cleanEmail);
    if (emailError) {
        return res.status(400).json({ message: emailError });
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
        return res.status(400).json({ message: passwordError });
    }

    try {
        // Hash the password and save the account as a student.
        const hashedPassword = await bcrypt.hash(password, 12);
        const query = 'INSERT INTO USERS (USERNAME, EMAIL, PASSWORD, ROLE) VALUES (?, ?, ?, ?)';
        const [result] = await db.query(query, [name, cleanEmail, hashedPassword, 'student']);

        // Keep the login token in an HttpOnly cookie.
        const token = signToken(result.insertId, 'student');
        res.cookie('jwt', token, {
            httpOnly: true,
            secure: secureCookie,
            sameSite: 'lax',
            maxAge: 60 * 60 * 1000
        });
        return res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Email already exists' });
        }
        return res.status(500).json({ message: 'Registration error' });
    }
}

// Save the login result and IP address. MySQL records the time.
async function recordLogin(result, ipAddress) {
    const query = 'INSERT INTO LOGIN_LOGS (RESULT, IP_ADDRESS) VALUES (?, ?)';
    await db.query(query, [result, ipAddress]);
}

// Check the email and password, then sign the user in.
async function loginUser(req, res) {
    const { email, password } = req.body || {};
    const cleanEmail = sanitizeInput(email);
    try {
        if (!cleanEmail || typeof password !== 'string' || !password) {
            await recordLogin('failure', req.ip);
            return res.status(400).json({ message: 'Please provide both email and password.' });
        }
        const query = 'SELECT ID, USERNAME, EMAIL, PASSWORD, ROLE FROM USERS WHERE EMAIL = ?';
        const [users] = await db.query(query, [cleanEmail]);
        if (users.length === 0) {
            await recordLogin('failure', req.ip);
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const user = users[0];
        const correctPassword = await bcrypt.compare(password, user.PASSWORD);
        if (!correctPassword) {
            await recordLogin('failure', req.ip);
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const token = signToken(user.ID, user.ROLE);
        await recordLogin('success', req.ip);
        res.cookie('jwt', token, {
            httpOnly: true,
            secure: secureCookie,
            sameSite: 'lax',
            maxAge: 60 * 60 * 1000
        });
        return res.status(200).json({
            message: 'User logged in successfully',
            user: { id: user.ID, username: user.USERNAME, email: user.EMAIL, role: user.ROLE }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Login error' });
    }
}

// Return the signed-in user's account details.
async function getCurrentUser(req, res) {
    try {
        const query = 'SELECT ID, USERNAME, EMAIL, ROLE FROM USERS WHERE ID = ?';
        const [users] = await db.query(query, [req.user.id]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'User not found' });
        }

        const user = users[0];
        return res.status(200).json({
            user: { id: user.ID, username: user.USERNAME, email: user.EMAIL, role: user.ROLE }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load account' });
    }
}

// Clear the login cookie.
function logoutUser(req, res) {
    res.clearCookie('jwt', { httpOnly: true, secure: secureCookie, sameSite: 'lax' });
    return res.status(200).json({ message: 'User logged out successfully' });
}

module.exports = { registerUser, loginUser, getCurrentUser, logoutUser };
