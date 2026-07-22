# CSC VALOD School Portal (`school-web-bakend--project`)

A minimalist, high-end editorial student and teacher management portal built with **Node.js, Express, EJS, PostgreSQL**, and **JWT Authentication**.

## 🏫 Features

- **Student Portal**: Personal Student Profile, Class Attendance Tracker, and Subject Marks Scorecard for **Maths**, **Drawing**, **GK**, **English**, and **Dance**.
- **Teacher Admin Portal (`/teacher/login`)**: Default admin access (`admin` / `admin`) to view master roster of 100 students across LKG and SKG wings.
- **Record & Attendance Editor (`/updatedetails`)**: Route allowing teachers to update student metadata, subject scores, and daily attendance logs with direct database persistence.
- **First-Time Login Orientation (`/welcome`)**: Interactive onboarding screen showing student name, class details, and portal features.
- **Design System**: Editorial typography (`Playfair Display` serif headlines, `Inter` sans, pure white `#FFFFFF` background, `#111111` contrast sections, `#BFE0F5` pale blue pills, 1px `#E5E5E5` hairlines, zero emojis, zero images, zero drop shadows).

## 💻 Quick Start

```bash
# Install dependencies
npm install

# Start application on Port 3030
node app.js
```

Open `http://localhost:3030` in your browser.

- **Teacher Credentials**: `admin` / `admin`
- **Student Credentials**: `2025001` (Aarav Sharma - LKG) / `password123`
