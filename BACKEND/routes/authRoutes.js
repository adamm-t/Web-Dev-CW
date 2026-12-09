const express = require('express');
const {
    registerUser, 
    loginUser,
    getCurrentUser,
    logoutUser
} = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddlewares');

const authRouter = express.Router();

// Register a new user
authRouter.post('/register', registerUser);

// Login a user
authRouter.post('/login', loginUser);

// Get the account for the signed-in user.
authRouter.get('/me', verifyToken, getCurrentUser);

// Logout a user
authRouter.post('/logout', logoutUser);

module.exports = authRouter;
