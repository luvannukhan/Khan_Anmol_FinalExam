const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

const STUDENTS_FILE = path.join(__dirname, 'students.json');
const COURSES_FILE = path.join(__dirname, 'courses.json');
const ENROLLMENTS_FILE = path.join(__dirname, 'enrollments.json');

// =========================
// Student Helper Functions
// =========================

async function loadStudents() {
    try {
        const data = await fs.promises.readFile(STUDENTS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }

        console.error('Error reading students file:', error);
        return [];
    }
}

async function saveStudents(students) {
    try {
        await fs.promises.writeFile(
            STUDENTS_FILE,
            JSON.stringify(students, null, 2),
            'utf8'
        );
    } catch (error) {
        console.error('Error writing students file:', error);
        throw error;
    }
}

// =========================
// Course Helper Functions
// =========================

async function loadCourses() {
    try {
        const data = await fs.promises.readFile(COURSES_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }

        console.error('Error reading courses file:', error);
        return [];
    }
}

async function saveCourses(courses) {
    try {
        await fs.promises.writeFile(
            COURSES_FILE,
            JSON.stringify(courses, null, 2),
            'utf8'
        );
    } catch (error) {
        console.error('Error writing courses file:', error);
        throw error;
    }
}

// =========================
// Enrollment Helper Functions
// =========================

async function loadEnrollments() {
    try {
        const data = await fs.promises.readFile(ENROLLMENTS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }

        console.error('Error reading enrollments file:', error);
        return [];
    }
}

async function saveEnrollments(enrollments) {
    try {
        await fs.promises.writeFile(
            ENROLLMENTS_FILE,
            JSON.stringify(enrollments, null, 2),
            'utf8'
        );
    } catch (error) {
        console.error('Error writing enrollments file:', error);
        throw error;
    }
}

// =====================================================
// STUDENT ENDPOINTS
// =====================================================

// Search for a student by name
app.post('/find-student', async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).send({
                error: 'Student name is required'
            });
        }

        const students = await loadStudents();

        const student = students.find(
            (item) => item.name === name
        );

        if (!student) {
            return res.status(404).send({
                error: 'Student not found'
            });
        }

        res.send(student);

    } catch (error) {
        console.error('Error finding student:', error);

        res.status(500).send({
            error: 'Internal server error'
        });
    }
});

// Add a student
app.post('/add-student', async (req, res) => {
    try {
        const { name, id, phone, zip } = req.body;

        if (!name || !id || !phone || !zip) {
            return res.status(400).send({
                error: 'All fields (name, id, phone, zip) are required'
            });
        }

        const students = await loadStudents();

        const newStudent = {
            name,
            id,
            phone,
            zip
        };

        students.push(newStudent);

        await saveStudents(students);

        res.status(201).send({
            message: 'Student added successfully',
            student: newStudent
        });

    } catch (error) {
        console.error('Error adding student:', error);

        res.status(500).send({
            error: 'Internal server error'
        });
    }
});

// Delete a student
app.post('/delete-student', async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).send({
                error: 'Student name is required'
            });
        }

        const students = await loadStudents();

        const index = students.findIndex(
            (item) => item.name === name
        );

        if (index === -1) {
            return res.status(404).send({
                error: 'Student not found'
            });
        }

        const deletedStudent = students.splice(index, 1)[0];

        await saveStudents(students);

        // Remove enrollments belonging to deleted student
        const enrollments = await loadEnrollments();

        const updatedEnrollments = enrollments.filter(
            (enrollment) =>
                String(enrollment.studentId) !== String(deletedStudent.id)
        );

        await saveEnrollments(updatedEnrollments);

        res.send({
            message: 'Student deleted successfully',
            student: deletedStudent
        });

    } catch (error) {
        console.error('Error deleting student:', error);

        res.status(500).send({
            error: 'Internal server error'
        });
    }
});
// Get all students
app.get('/all-students', async (req, res) => {
    try {
        const students = await loadStudents();
        res.send(students);
    } catch (error) {
        console.error('Error getting students:', error);
        res.status(500).send({
            error: 'Internal server error'
        });
    }
});
// =====================================================
// COURSE ENDPOINTS
// =====================================================

// Add a course
app.post('/add-course', async (req, res) => {
    try {
        const { id, name } = req.body;

        if (!id || !name) {
            return res.status(400).send({
                error: 'Course ID and course name are required'
            });
        }

        const courses = await loadCourses();

        const existingCourse = courses.find(
            (course) => course.id === id
        );

        if (existingCourse) {
            return res.status(409).send({
                error: 'Course already exists'
            });
        }

        const newCourse = {
            id,
            name
        };

        courses.push(newCourse);

        await saveCourses(courses);

        res.status(201).send({
            message: 'Course added successfully',
            course: newCourse
        });

    } catch (error) {
        console.error('Error adding course:', error);

        res.status(500).send({
            error: 'Internal server error'
        });
    }
});

// Get all courses
app.get('/courses', async (req, res) => {
    try {
        const courses = await loadCourses();

        res.send(courses);

    } catch (error) {
        console.error('Error getting courses:', error);

        res.status(500).send({
            error: 'Internal server error'
        });
    }
});

// Delete a course
app.post('/delete-course', async (req, res) => {
    try {
        const { id } = req.body;

        if (!id) {
            return res.status(400).send({
                error: 'Course ID is required'
            });
        }

        const courses = await loadCourses();

        const index = courses.findIndex(
            (course) => course.id === id
        );

        if (index === -1) {
            return res.status(404).send({
                error: 'Course not found'
            });
        }

        const deletedCourse = courses.splice(index, 1)[0];

        await saveCourses(courses);

        // Remove enrollments belonging to deleted course
        const enrollments = await loadEnrollments();

        const updatedEnrollments = enrollments.filter(
            (enrollment) =>
                enrollment.courseId !== deletedCourse.id
        );

        await saveEnrollments(updatedEnrollments);

        res.send({
            message: 'Course deleted successfully',
            course: deletedCourse
        });

    } catch (error) {
        console.error('Error deleting course:', error);

        res.status(500).send({
            error: 'Internal server error'
        });
    }
});

// =====================================================
// ENROLLMENT ENDPOINTS
// =====================================================

// Enroll a student in a course
app.post('/enroll', async (req, res) => {
    try {
        const { studentId, courseId } = req.body;

        if (!studentId || !courseId) {
            return res.status(400).send({
                error: 'Student and course are required'
            });
        }

        const students = await loadStudents();
        const courses = await loadCourses();
        const enrollments = await loadEnrollments();

        // Make sure student exists
        const student = students.find(
            (item) => String(item.id) === String(studentId)
        );

        if (!student) {
            return res.status(404).send({
                error: 'Student not found'
            });
        }

        // Make sure course exists
        const course = courses.find(
            (item) => item.id === courseId
        );

        if (!course) {
            return res.status(404).send({
                error: 'Course not found'
            });
        }

        // Prevent duplicate enrollment
        const alreadyEnrolled = enrollments.find(
            (enrollment) =>
                String(enrollment.studentId) === String(studentId) &&
                enrollment.courseId === courseId
        );

        if (alreadyEnrolled) {
            return res.status(409).send({
                error: 'Student is already enrolled in this course'
            });
        }

        const newEnrollment = {
            studentId: String(studentId),
            courseId
        };

        enrollments.push(newEnrollment);

        await saveEnrollments(enrollments);

        res.status(201).send({
            message: 'Student enrolled successfully',
            enrollment: newEnrollment
        });

    } catch (error) {
        console.error('Error enrolling student:', error);

        res.status(500).send({
            error: 'Internal server error'
        });
    }
});

// Get all students enrolled in a course
app.get('/course-students/:courseId', async (req, res) => {
    try {
        const { courseId } = req.params;

        const courses = await loadCourses();
        const students = await loadStudents();
        const enrollments = await loadEnrollments();

        const course = courses.find(
            (item) => item.id === courseId
        );

        if (!course) {
            return res.status(404).send({
                error: 'Course not found'
            });
        }

        const courseEnrollments = enrollments.filter(
            (enrollment) =>
                enrollment.courseId === courseId
        );

        const enrolledStudents = courseEnrollments
            .map((enrollment) =>
                students.find(
                    (student) =>
                        String(student.id) === String(enrollment.studentId)
                )
            )
            .filter(Boolean);

        res.send(enrolledStudents);

    } catch (error) {
        console.error('Error getting enrolled students:', error);

        res.status(500).send({
            error: 'Internal server error'
        });
    }
});

// =====================================================
// START SERVER
// =====================================================

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});