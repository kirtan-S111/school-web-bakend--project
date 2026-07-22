const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const poolConfig = {
    user: process.env.PGUSER || 'postgres',
    host: process.env.PGHOST || 'localhost',
    database: process.env.PGDATABASE || 'student_db',
    password: process.env.PGPASSWORD || 'postgres',
    port: parseInt(process.env.PGPORT || '5432'),
    connectionTimeoutMillis: 2000,
};

let pool = null;
let usePg = false;

// 100 Student Names provided by user
const studentNames = [
    "Aarav Sharma", "Vivaan Patel", "Aditya Singh", "Arjun Verma", "Rohan Gupta", "Kunal Mehta", "Yash Shah", "Krish Desai", "Aryan Nair", "Dhruv Joshi",
    "Ishaan Rao", "Neel Kulkarni", "Rahul Iyer", "Siddharth Reddy", "Manav Choudhary", "Dev Mishra", "Harsh Agrawal", "Nikhil Pandey", "Akash Trivedi", "Aniket Thakur",
    "Priya Sharma", "Ananya Patel", "Diya Shah", "Aditi Singh", "Sneha Gupta", "Riya Mehta", "Kavya Nair", "Pooja Verma", "Neha Joshi", "Simran Kaur",
    "Meera Iyer", "Isha Rao", "Nandini Kulkarni", "Tanvi Deshmukh", "Muskan Choudhary", "Ayesha Khan", "Zoya Sheikh", "Fatima Ansari", "Sameer Khan", "Imran Sheikh",
    "Arif Qureshi", "Salman Ansari", "Faizan Siddiqui", "Rehan Pathan", "Sana Khan", "Alina Sheikh", "Mariam Ansari", "Yusuf Qureshi", "Kabir Malhotra", "Aman Bansal",
    "Mohit Arora", "Gaurav Sethi", "Tanish Bhatia", "Varun Kapoor", "Ritesh Saxena", "Chirag Jain", "Parth Modi", "Ronak Bhatt", "Meet Solanki", "Hitesh Parmar",
    "Bhavesh Chauhan", "Darshan Vyas", "Jatin Goyal", "Pankaj Tiwari", "Saurabh Dubey", "Mayank Srivastava", "Shubham Yadav", "Abhishek Maurya", "Rohit Yadav", "Ashish Kumar",
    "Deepak Soni", "Naveen Gill", "Gurpreet Sandhu", "Jaspreet Brar", "Manpreet Dhillon", "Balraj Sidhu", "Harleen Kaur", "Navjot Singh", "Tejas Patil", "Omkar Jadhav",
    "Sagar Pawar", "Pranav Shinde", "Amol More", "Vaibhav Sawant", "Chetan Gaikwad", "Sakshi Patil", "Vaishnavi Jadhav", "Shruti Pawar", "Rutuja Shinde", "Pratiksha More",
    "Keshav Bose", "Anirban Ghosh", "Sayan Banerjee", "Subhajit Dutta", "Soumya Chatterjee", "Debashis Mukherjee", "Ananya Das", "Ritika Sen", "Tanmay Roy", "Suhani Chakraborty"
];

function generateMockData() {
    const defaultPassword = bcrypt.hashSync('password123', 10);
    const students = [];
    const student_marks = [];
    const attendance = [];

    const subjects = [
        { code: 'MTH-01', name: 'Maths' },
        { code: 'DRW-02', name: 'Drawing' },
        { code: 'GK-03', name: 'GK (General Knowledge)' },
        { code: 'ENG-04', name: 'English' },
        { code: 'DNC-05', name: 'Dance' }
    ];

    let markId = 1;
    let attId = 1;

    studentNames.forEach((name, index) => {
        const idNum = 2025001 + index;
        const student_id = idNum.toString();
        const stdClass = index < 50 ? 'LKG' : 'SKG';
        const roll_no = `CSC-${stdClass}-${(index % 50 + 1).toString().padStart(3, '0')}`;
        const emailName = name.toLowerCase().replace(/ /g, '.');
        const email = `${emailName}@cscvalod.edu`;

        students.push({
            student_id,
            name,
            roll_no,
            email,
            password: defaultPassword,
            course_name: `${stdClass} (CSC VALOD)`,
            is_first_login: index === 0,
            department: 'CSC VALOD',
            semester: stdClass,
            created_at: new Date()
        });

        subjects.forEach(sub => {
            const baseMarks = 80 + ((index * 3 + sub.code.charCodeAt(0)) % 21);
            let grade = 'A';
            if (baseMarks >= 95) grade = 'O';
            else if (baseMarks >= 90) grade = 'A+';
            else if (baseMarks >= 85) grade = 'A';
            else grade = 'B+';

            student_marks.push({
                id: markId++,
                student_id,
                subject_code: sub.code,
                subject_name: sub.name,
                marks_obtained: baseMarks,
                max_marks: 100,
                grade
            });
        });

        const dates = [
            '2026-07-22', '2026-07-21', '2026-07-20', '2026-07-19', '2026-07-18',
            '2026-07-17', '2026-07-16', '2026-07-15', '2026-07-14', '2026-07-13'
        ];

        dates.forEach((d, dIdx) => {
            let status = 'Present';
            let remarks = 'On Time';
            if ((index + dIdx) % 9 === 0) {
                status = 'Absent';
                remarks = 'Leave Application';
            } else if ((index + dIdx) % 7 === 0) {
                status = 'Late';
                remarks = '15 mins late';
            }

            attendance.push({
                id: attId++,
                student_id,
                date: d,
                status,
                remarks
            });
        });
    });

    return { students, student_marks, attendance };
}

const mockDb = generateMockData();

async function initDb() {
    try {
        pool = new Pool(poolConfig);
        const client = await pool.connect();
        
        await client.query(`
            CREATE TABLE IF NOT EXISTS students (
                student_id VARCHAR(20) PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                roll_no VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                course_name VARCHAR(100) NOT NULL,
                is_first_login BOOLEAN DEFAULT TRUE,
                department VARCHAR(100) DEFAULT 'CSC VALOD',
                semester VARCHAR(20) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS student_marks (
                id SERIAL PRIMARY KEY,
                student_id VARCHAR(20) REFERENCES students(student_id) ON DELETE CASCADE,
                subject_code VARCHAR(20) NOT NULL,
                subject_name VARCHAR(100) NOT NULL,
                marks_obtained INT NOT NULL,
                max_marks INT NOT NULL DEFAULT 100,
                grade VARCHAR(5) NOT NULL
            );

            CREATE TABLE IF NOT EXISTS attendance (
                id SERIAL PRIMARY KEY,
                student_id VARCHAR(20) REFERENCES students(student_id) ON DELETE CASCADE,
                date DATE NOT NULL,
                status VARCHAR(20) NOT NULL,
                remarks VARCHAR(255) DEFAULT 'Regular Class'
            );
        `);

        const res = await client.query('SELECT * FROM students WHERE student_id = $1', ['2025001']);
        if (res.rows.length === 0) {
            for (const s of mockDb.students) {
                await client.query(`
                    INSERT INTO students (student_id, name, roll_no, email, password, course_name, is_first_login, department, semester)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                    ON CONFLICT (student_id) DO NOTHING
                `, [s.student_id, s.name, s.roll_no, s.email, s.password, s.course_name, s.is_first_login, s.department, s.semester]);
            }

            for (const m of mockDb.student_marks) {
                await client.query(`
                    INSERT INTO student_marks (student_id, subject_code, subject_name, marks_obtained, max_marks, grade)
                    VALUES ($1, $2, $3, $4, $5, $6)
                `, [m.student_id, m.subject_code, m.subject_name, m.marks_obtained, m.max_marks, m.grade]);
            }

            for (const a of mockDb.attendance) {
                await client.query(`
                    INSERT INTO attendance (student_id, date, status, remarks)
                    VALUES ($1, $2, $3, $4)
                `, [a.student_id, a.date, a.status, a.remarks]);
            }
        }

        client.release();
        usePg = true;
        console.log('✅ Connected successfully to PostgreSQL database (CSC VALOD loaded)!');
    } catch (err) {
        console.warn('⚠️  PostgreSQL connection failed/offline. Falling back to in-memory store (100 students loaded).');
        usePg = false;
    }
}

const db = {
    initDb,

    verifyTeacherCredentials(username, password) {
        if ((username === 'admin' || username === 'teacher') && (password === 'admin' || password === 'admin123')) {
            return { username: 'admin', name: 'Head Teacher (CSC VALOD)', role: 'teacher' };
        }
        return null;
    },

    async findStudentByIdOrRollOrEmail(identifier) {
        if (usePg && pool) {
            const res = await pool.query(
                'SELECT * FROM students WHERE student_id = $1 OR roll_no = $1 OR email = $1',
                [identifier]
            );
            return res.rows[0] || null;
        } else {
            return mockDb.students.find(
                s => s.student_id === identifier || s.roll_no === identifier || s.email === identifier
            ) || null;
        }
    },

    async findStudentById(student_id) {
        if (usePg && pool) {
            const res = await pool.query('SELECT * FROM students WHERE student_id = $1', [student_id]);
            return res.rows[0] || null;
        } else {
            return mockDb.students.find(s => s.student_id === student_id) || null;
        }
    },

    async setFirstLoginComplete(student_id) {
        if (usePg && pool) {
            await pool.query('UPDATE students SET is_first_login = false WHERE student_id = $1', [student_id]);
        } else {
            const student = mockDb.students.find(s => s.student_id === student_id);
            if (student) {
                student.is_first_login = false;
            }
        }
    },

    async getStudentMarks(student_id) {
        if (usePg && pool) {
            const res = await pool.query('SELECT * FROM student_marks WHERE student_id = $1 ORDER BY id ASC', [student_id]);
            return res.rows;
        } else {
            return mockDb.student_marks.filter(m => m.student_id === student_id);
        }
    },

    async getStudentAttendance(student_id) {
        if (usePg && pool) {
            const res = await pool.query('SELECT * FROM attendance WHERE student_id = $1 ORDER BY date DESC', [student_id]);
            return res.rows;
        } else {
            return mockDb.attendance.filter(a => a.student_id === student_id);
        }
    },

    async getAttendanceSummary(student_id) {
        const records = await this.getStudentAttendance(student_id);
        const total = records.length;
        const present = records.filter(r => r.status === 'Present').length;
        const late = records.filter(r => r.status === 'Late').length;
        const absent = records.filter(r => r.status === 'Absent').length;
        const percentage = total > 0 ? (((present + late * 0.5) / total) * 100).toFixed(1) : '100.0';

        return { total, present, late, absent, percentage, records };
    },

    async getAllStudents() {
        let studentsList = [];
        if (usePg && pool) {
            const res = await pool.query('SELECT * FROM students ORDER BY student_id ASC');
            studentsList = res.rows;
        } else {
            studentsList = mockDb.students;
        }

        const result = [];
        for (const s of studentsList) {
            const marks = await this.getStudentMarks(s.student_id);
            let total = 0, max = 0;
            marks.forEach(m => { total += m.marks_obtained; max += m.max_marks; });
            const avgPct = max > 0 ? ((total / max) * 100).toFixed(1) : '0.0';

            const attSummary = await this.getAttendanceSummary(s.student_id);

            result.push({
                ...s,
                avgPct,
                totalMarks: total,
                attPct: attSummary.percentage
            });
        }
        return result;
    },

    // Persistent Update Method for /updatedetails (Metadata, Subject Marks & Attendance)
    async updateStudentDetails(student_id, data) {
        const { name, roll_no, semester, email, marks, attendanceLogs } = data;
        const course_name = `${semester} (CSC VALOD)`;

        // 1. Update Student Table / MockDb
        if (usePg && pool) {
            await pool.query(`
                UPDATE students 
                SET name = $1, roll_no = $2, semester = $3, course_name = $4, email = $5
                WHERE student_id = $6
            `, [name, roll_no, semester, course_name, email, student_id]);
        } else {
            const student = mockDb.students.find(s => s.student_id === student_id);
            if (student) {
                student.name = name;
                student.roll_no = roll_no;
                student.semester = semester;
                student.course_name = course_name;
                student.email = email;
            }
        }

        // 2. Update Subject Marks (Maths, Drawing, GK, English, Dance)
        if (marks && typeof marks === 'object') {
            for (const [code, scoreStr] of Object.entries(marks)) {
                const score = parseInt(scoreStr) || 0;
                let grade = 'A';
                if (score >= 95) grade = 'O';
                else if (score >= 90) grade = 'A+';
                else if (score >= 85) grade = 'A';
                else grade = 'B+';

                if (usePg && pool) {
                    await pool.query(`
                        UPDATE student_marks
                        SET marks_obtained = $1, grade = $2
                        WHERE student_id = $3 AND subject_code = $4
                    `, [score, grade, student_id, code]);
                } else {
                    const markRec = mockDb.student_marks.find(m => m.student_id === student_id && m.subject_code === code);
                    if (markRec) {
                        markRec.marks_obtained = score;
                        markRec.grade = grade;
                    }
                }
            }
        }

        // 3. Update Attendance Records
        if (attendanceLogs && typeof attendanceLogs === 'object') {
            for (const [attId, attObj] of Object.entries(attendanceLogs)) {
                const status = attObj.status || 'Present';
                const remarks = attObj.remarks || 'Regular Class';

                if (usePg && pool) {
                    await pool.query(`
                        UPDATE attendance
                        SET status = $1, remarks = $2
                        WHERE id = $3 AND student_id = $4
                    `, [status, remarks, parseInt(attId), student_id]);
                } else {
                    const attRec = mockDb.attendance.find(a => a.id === parseInt(attId) && a.student_id === student_id);
                    if (attRec) {
                        attRec.status = status;
                        attRec.remarks = remarks;
                    }
                }
            }
        }

        return true;
    }
};

module.exports = db;
