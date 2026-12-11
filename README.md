# Campus Desk

I made Campus Desk as a simple university portal. Students can see modules and submit written coursework. Lecturers can publish coursework and read answers. Admin tasks are done with Postman or MySQL because there's no admin page yet.

The frontend uses HTML, CSS and JavaScript. The backend uses Node.js and MySQL. I used Express, mysql2, bcrypt, jsonwebtoken, cookie-parser, dotenv, cors and express-rate-limit.

## Setup

1. Start MySQL and create a database called `campus_desk`.
2. Open `BACKEND` in a terminal and run `npm install`.
3. Create `BACKEND/.env` with your own details:

   ```text
   PORT=5001
   DB_USER=your_mysql_user
   DB_PASSWORD=your_mysql_password
   DB_NAME=campus_desk
   JWT_SECRET=your_secret
   JWT_EXPIRES_IN=1h
   ```

4. Run `node server.js` from `BACKEND`.
5. Open `http://127.0.0.1:5001` in your browser. Add users, courses and enrolments through Postman or MySQL.

Don't share or commit your `.env` file.
