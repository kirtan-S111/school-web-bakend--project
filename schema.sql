-- PostgreSQL Schema for CSC VALOD School Portal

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
    status VARCHAR(20) NOT NULL, -- Present, Absent, Late
    remarks VARCHAR(255) DEFAULT 'Regular Class'
);

-- Seed Data for Student 2025001 (Aarav Sharma - LKG - CSC VALOD)
INSERT INTO students (student_id, name, roll_no, email, password, course_name, is_first_login, department, semester)
VALUES 
('2025001', 'Aarav Sharma', 'CSC-LKG-001', 'aarav.sharma@cscvalod.edu', '$2a$10$wT8K.y4E/3vS3a5nU6u3x.fQ1fJ7eX8pZ6w.7c8d9e0f1a2b3c4d5', 'LKG (Lower Kindergarten)', true, 'CSC VALOD', 'LKG'),
('2025002', 'Vivaan Patel', 'CSC-LKG-002', 'vivaan.patel@cscvalod.edu', '$2a$10$wT8K.y4E/3vS3a5nU6u3x.fQ1fJ7eX8pZ6w.7c8d9e0f1a2b3c4d5', 'LKG (Lower Kindergarten)', false, 'CSC VALOD', 'LKG'),
('2025051', 'Mohit Arora', 'CSC-SKG-051', 'mohit.arora@cscvalod.edu', '$2a$10$wT8K.y4E/3vS3a5nU6u3x.fQ1fJ7eX8pZ6w.7c8d9e0f1a2b3c4d5', 'SKG (Senior Kindergarten)', true, 'CSC VALOD', 'SKG')
ON CONFLICT (student_id) DO NOTHING;

-- Seed Subject Marks for CSC VALOD (Maths, Drawing, GK, English, Dance)
INSERT INTO student_marks (student_id, subject_code, subject_name, marks_obtained, max_marks, grade)
VALUES 
('2025001', 'MTH-01', 'Maths', 94, 100, 'A+'),
('2025001', 'DRW-02', 'Drawing', 98, 100, 'O'),
('2025001', 'GK-03', 'GK (General Knowledge)', 90, 100, 'A+'),
('2025001', 'ENG-04', 'English', 92, 100, 'A+'),
('2025001', 'DNC-05', 'Dance', 95, 100, 'O'),

('2025002', 'MTH-01', 'Maths', 88, 100, 'A'),
('2025002', 'DRW-02', 'Drawing', 95, 100, 'O'),
('2025002', 'GK-03', 'GK (General Knowledge)', 85, 100, 'A'),
('2025002', 'ENG-04', 'English', 90, 100, 'A+'),
('2025002', 'DNC-05', 'Dance', 92, 100, 'A+')
ON CONFLICT DO NOTHING;

-- Seed Attendance Records for 2025001
INSERT INTO attendance (student_id, date, status, remarks)
VALUES 
('2025001', '2026-07-22', 'Present', 'On Time'),
('2025001', '2026-07-21', 'Present', 'On Time'),
('2025001', '2026-07-20', 'Present', 'On Time'),
('2025001', '2026-07-19', 'Present', 'On Time'),
('2025001', '2026-07-18', 'Late', '10 mins late'),
('2025001', '2026-07-17', 'Present', 'On Time'),
('2025001', '2026-07-16', 'Absent', 'Sick Leave'),
('2025001', '2026-07-15', 'Present', 'On Time')
ON CONFLICT DO NOTHING;
