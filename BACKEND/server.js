// Load the local settings before starting the server.
require('dotenv').config({ path: __dirname + '/.env' });

const { app } = require('./index.js');
const { 
  db, 
  createUserTable,
  createCourseTable,
  createEnrolmentTable,
  createLecturerCourseTable,
  createCourseworkTable,
  createSubmissionTable,
  createLoginLogTable } = require('./db.js');

async function startServer() {
  try {
    await db.query(createUserTable);
    console.log('Users table created or already exists.');

    await db.query(createCourseTable);
    console.log('Courses table created or already exists.');

    await db.query(createEnrolmentTable);
    console.log('Enrolments table created or already exists.');

    await db.query(createLecturerCourseTable);
    console.log('Lecturer course table created or already exists.');

    await db.query(createCourseworkTable);
    console.log('Coursework table created or already exists.');

    await db.query(createSubmissionTable);
    console.log('Submissions table created or already exists.');

    await db.query(createLoginLogTable);
    console.log('Login logs table created or already exists.');
    
    // Railway needs the server to listen on all network addresses.
    let host = '127.0.0.1';
    if (process.env.NODE_ENV === 'production') host = '0.0.0.0';
    const port = process.env.PORT || 5001;
    app.listen(port, host, () => {
      console.log(`Server is running on ${host}:${port}`);
    });
  } catch (error) {
    console.error('Error initializing the database:', error);
    process.exitCode = 1;
    await db.end(); 
  }
}

startServer();
