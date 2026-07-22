require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = require('./db');
const { authenticateToken, requireAuth, requireTeacher, redirectIfLoggedIn, JWT_SECRET } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3030; // Updated to Port 3030

// View Engine & Static Assets
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Global Auth Middleware
app.use(authenticateToken);

// ==========================================
// ROUTES
// ==========================================

// Root Navigation Handler
app.get('/', (req, res) => {
    if (!req.user) {
        return res.redirect('/login');
    }
    if (req.user.role === 'teacher') {
        return res.redirect('/teacher/dashboard');
    }
    if (req.user.is_first_login) {
        return res.redirect('/welcome');
    }
    return res.redirect('/student-info');
});

// 1) STUDENT LOGIN ROUTE
app.get('/login', redirectIfLoggedIn, (req, res) => {
    res.render('login', { error: null });
});

app.post('/login', redirectIfLoggedIn, async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.render('login', { error: 'Please enter both Student ID and Password.' });
        }

        const student = await db.findStudentByIdOrRollOrEmail(identifier.trim());

        if (!student) {
            return res.render('login', { error: 'Invalid Student ID or password.' });
        }

        const passwordMatch = await bcrypt.compare(password, student.password);
        if (!passwordMatch) {
            return res.render('login', { error: 'Invalid Student ID or password.' });
        }

        const token = jwt.sign(
            { student_id: student.student_id, roll_no: student.roll_no, role: 'student' },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000,
            sameSite: 'lax'
        });

        if (student.is_first_login) {
            return res.redirect('/welcome');
        } else {
            return res.redirect('/student-info');
        }
    } catch (err) {
        console.error('Login Error:', err);
        res.render('login', { error: 'An unexpected server error occurred.' });
    }
});

// 2) TEACHER / ADMIN LOGIN ROUTE
app.get('/teacher/login', redirectIfLoggedIn, (req, res) => {
    res.render('teacher-login', { error: null });
});

app.post('/teacher/login', redirectIfLoggedIn, (req, res) => {
    const { username, password } = req.body;

    const teacher = db.verifyTeacherCredentials(username ? username.trim() : '', password ? password.trim() : '');

    if (!teacher) {
        return res.render('teacher-login', { error: 'Invalid teacher username or password. Default is admin / admin.' });
    }

    const token = jwt.sign(
        { username: teacher.username, role: 'teacher' },
        JWT_SECRET,
        { expiresIn: '24h' }
    );

    res.cookie('token', token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: 'lax'
    });

    res.redirect('/teacher/dashboard');
});

// 3) TEACHER DASHBOARD (Master Student Roster)
app.get('/teacher/dashboard', requireTeacher, async (req, res) => {
    try {
        const students = await db.getAllStudents();
        res.render('teacher-dashboard', { students });
    } catch (err) {
        console.error(err);
        res.render('teacher-dashboard', { students: [] });
    }
});

// 4) EDIT STUDENT DETAILS & ATTENDANCE ROUTE (/updatedetails - GET & POST)
app.get('/updatedetails', requireTeacher, async (req, res) => {
    try {
        const student_id = req.query.student_id;
        if (!student_id) {
            return res.redirect('/teacher/dashboard');
        }

        const student = await db.findStudentById(student_id);
        if (!student) {
            return res.redirect('/teacher/dashboard');
        }

        const marks = await db.getStudentMarks(student_id);
        const attendanceRecords = await db.getStudentAttendance(student_id);

        res.render('updatedetails', { student, marks, attendanceRecords, successMessage: null });
    } catch (err) {
        console.error(err);
        res.redirect('/teacher/dashboard');
    }
});

app.post('/updatedetails', requireTeacher, async (req, res) => {
    try {
        const { student_id, name, roll_no, semester, email, marks, attendanceLogs } = req.body;

        await db.updateStudentDetails(student_id, {
            name,
            roll_no,
            semester,
            email,
            marks,
            attendanceLogs
        });

        const student = await db.findStudentById(student_id);
        const updatedMarks = await db.getStudentMarks(student_id);
        const updatedAttendance = await db.getStudentAttendance(student_id);

        res.render('updatedetails', {
            student,
            marks: updatedMarks,
            attendanceRecords: updatedAttendance,
            successMessage: `Successfully updated record, subject marks, and attendance logs for ${name} in database!`
        });
    } catch (err) {
        console.error('Update Error:', err);
        res.redirect('/teacher/dashboard');
    }
});

// 5) WELCOME ROUTE (First Time Login Landing)
app.get('/welcome', requireAuth, (req, res) => {
    res.render('welcome');
});

app.post('/api/complete-welcome', requireAuth, async (req, res) => {
    try {
        await db.setFirstLoginComplete(req.user.student_id);
        res.json({ success: true, message: 'Welcome completed.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to update.' });
    }
});

// 6) STUDENT INFO PAGE
app.get('/student-info', requireAuth, (req, res) => {
    res.render('student-info');
});

// 7) MARKS PAGE
app.get('/marks', requireAuth, async (req, res) => {
    try {
        const marks = await db.getStudentMarks(req.user.student_id);
        res.render('marks', { marks });
    } catch (err) {
        console.error(err);
        res.render('marks', { marks: [] });
    }
});

// 8) ATTENDANCE PAGE
app.get('/attendance', requireAuth, async (req, res) => {
    try {
        const summary = await db.getAttendanceSummary(req.user.student_id);
        res.render('attendance', { summary });
    } catch (err) {
        console.error(err);
        res.render('attendance', { summary: { total: 0, present: 0, late: 0, absent: 0, percentage: '0.0', records: [] } });
    }
});

// 9) LOGOUT
app.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/login');
});

// 404 Fallback
app.use((req, res) => {
    res.status(404).redirect('/');
});

// Start Server & Initialize DB
db.initDb().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 CSC VALOD School Portal running at http://localhost:${PORT}`);
    });
});
