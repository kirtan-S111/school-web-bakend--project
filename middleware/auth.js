const jwt = require('jsonwebtoken');
const db = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'project1_editorial_student_secret_key_2025';

async function authenticateToken(req, res, next) {
    const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);

    if (!token) {
        req.user = null;
        res.locals.user = null;
        return next();
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.role === 'teacher') {
            req.user = {
                username: decoded.username,
                name: 'Head Teacher (CSC VALOD)',
                role: 'teacher'
            };
            res.locals.user = req.user;
        } else {
            const student = await db.findStudentById(decoded.student_id);
            if (student) {
                req.user = { ...student, role: 'student' };
                res.locals.user = req.user;
            } else {
                req.user = null;
                res.locals.user = null;
            }
        }
    } catch (err) {
        req.user = null;
        res.locals.user = null;
    }
    next();
}

function requireAuth(req, res, next) {
    if (!req.user) {
        return res.redirect('/login');
    }
    next();
}

function requireTeacher(req, res, next) {
    if (!req.user || req.user.role !== 'teacher') {
        return res.redirect('/teacher/login');
    }
    next();
}

function redirectIfLoggedIn(req, res, next) {
    if (req.user) {
        if (req.user.role === 'teacher') {
            return res.redirect('/teacher/dashboard');
        }
        if (req.user.is_first_login) {
            return res.redirect('/welcome');
        }
        return res.redirect('/student-info');
    }
    next();
}

module.exports = {
    authenticateToken,
    requireAuth,
    requireTeacher,
    redirectIfLoggedIn,
    JWT_SECRET
};
