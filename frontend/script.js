async function searchStudent(event) {
    event.preventDefault();
    const name = document.getElementById('studentName').value;

    try {
        const response = await fetch('http://localhost:3000/find-student', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name })
        });

        if (response.status === 404) {
            alert("Cannot find the student.");
            return;
        }

        if (!response.ok) {
            alert("An error occurred while searching for the student.");
            return;
        }

        const student = await response.json();
        document.getElementById('resultTable').innerHTML = `
            <tr>
                <td>${student.name}</td>
                <td>${student.id}</td>
                <td>${student.phone}</td>
                <td>${student.zip}</td>
                <td><button type="button" onclick="deleteStudent('${encodeURIComponent(student.name)}')">Delete</button></td>
            </tr>
        `;
    } catch (error) {
        console.error("Error:", error);
        alert("An error occurred while searching for the student.");
    }
}

async function deleteStudent(encodedName) {
    const name = decodeURIComponent(encodedName);

    if (!confirm(`Delete student ${name}?`)) {
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/delete-student', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name })
        });

        if (response.status === 404) {
            alert("Student not found or already deleted.");
            return;
        }

        if (!response.ok) {
            const error = await response.json();
            alert(`Error: ${error.error}`);
            return;
        }

        alert("Student deleted successfully.");
        document.getElementById('resultTable').innerHTML = '';
    } catch (error) {
        console.error("Error:", error);
        alert("An error occurred while deleting the student.");
    }
}

async function addStudent(event) {
    event.preventDefault();
    const name = document.getElementById('addName').value;
    const id = document.getElementById('addId').value;
    const phone = document.getElementById('addPhone').value;
    const zip = document.getElementById('addZip').value;

    try {
        const response = await fetch('http://localhost:3000/add-student', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, id, phone, zip })
        });

        if (!response.ok) {
            const error = await response.json();
            alert(`Error: ${error.error}`);
            return;
        }

        alert("Student added successfully!");
        document.querySelector('form[onsubmit="addStudent(event)"]').reset();
    } catch (error) {
        console.error("Error:", error);
        alert("An error occurred while adding the student.");
    }
}
// =====================================================
// COURSE MANAGEMENT
// =====================================================

async function addCourse(event) {
    event.preventDefault();

    const id = document.getElementById('courseId').value.trim();
    const name = document.getElementById('courseName').value.trim();

    try {
        const response = await fetch('http://localhost:3000/add-course', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id, name })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(`Error: ${data.error}`);
            return;
        }

        alert('Course added successfully!');

        document.getElementById('courseId').value = '';
        document.getElementById('courseName').value = '';

        await listCourses();

    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while adding the course.');
    }
}


// List all courses
async function listCourses() {
    try {
        const response = await fetch('http://localhost:3000/courses');

        if (!response.ok) {
            alert('Unable to load courses.');
            return;
        }

        const courses = await response.json();

        const courseTable = document.getElementById('courseTable');

        courseTable.innerHTML = '';

        courses.forEach(course => {

            const row = document.createElement('tr');

            row.innerHTML = `
                <td>${course.id}</td>
                <td>${course.name}</td>
                <td>
                    <button
                        type="button"
                        onclick="deleteCourse('${encodeURIComponent(course.id)}')"
                    >
                        Delete
                    </button>
                </td>
            `;

            courseTable.appendChild(row);
        });

        populateCourseDropdowns(courses);

    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while loading courses.');
    }
}


// Delete a course
async function deleteCourse(encodedId) {

    const id = decodeURIComponent(encodedId);

    if (!confirm(`Delete course ${id}?`)) {
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/delete-course', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(`Error: ${data.error}`);
            return;
        }

        alert('Course deleted successfully!');

        await listCourses();

    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while deleting the course.');
    }
}


// =====================================================
// DROPDOWNS
// =====================================================

async function loadStudentsForDropdown() {

    try {

        const response = await fetch('http://localhost:3000/all-students');

        if (!response.ok) {
            alert('Unable to load students.');
            return;
        }

        const students = await response.json();

        const studentSelect =
            document.getElementById('studentSelect');

        studentSelect.innerHTML = `
            <option value="">
                Select a student
            </option>
        `;

        students.forEach(student => {

            const option = document.createElement('option');

            option.value = student.id;

            option.textContent =
                `${student.name} (${student.id})`;

            studentSelect.appendChild(option);
        });

    } catch (error) {

        console.error('Error:', error);

    }
}


function populateCourseDropdowns(courses) {

    const enrollmentSelect =
        document.getElementById('enrollmentCourseSelect');

    const studentListSelect =
        document.getElementById('studentListCourseSelect');

    enrollmentSelect.innerHTML = `
        <option value="">
            Select a course
        </option>
    `;

    studentListSelect.innerHTML = `
        <option value="">
            Select a course
        </option>
    `;

    courses.forEach(course => {

        const option1 =
            document.createElement('option');

        option1.value = course.id;

        option1.textContent =
            `${course.id} - ${course.name}`;

        enrollmentSelect.appendChild(option1);


        const option2 =
            document.createElement('option');

        option2.value = course.id;

        option2.textContent =
            `${course.id} - ${course.name}`;

        studentListSelect.appendChild(option2);

    });
}


// =====================================================
// ENROLLMENT
// =====================================================

async function enrollStudent(event) {

    event.preventDefault();

    const studentId =
        document.getElementById('studentSelect').value;

    const courseId =
        document.getElementById('enrollmentCourseSelect').value;

    try {

        const response =
            await fetch('http://localhost:3000/enroll', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    studentId,
                    courseId
                })

            });

        const data = await response.json();

        if (!response.ok) {

            alert(`Error: ${data.error}`);

            return;
        }

        alert('Student enrolled successfully!');

        document.getElementById('studentSelect').value = '';
        document.getElementById('enrollmentCourseSelect').value = '';

    } catch (error) {

        console.error('Error:', error);

        alert('An error occurred while enrolling the student.');

    }
}


// =====================================================
// LIST STUDENTS IN COURSE
// =====================================================

async function listStudentsInCourse() {

    const courseId =
        document.getElementById('studentListCourseSelect').value;

    if (!courseId) {

        alert('Please select a course.');

        return;
    }

    try {

        const response =
            await fetch(
                `http://localhost:3000/course-students/${encodeURIComponent(courseId)}`
            );

        const data = await response.json();

        if (!response.ok) {

            alert(`Error: ${data.error}`);

            return;
        }

        const list =
            document.getElementById('enrolledStudents');

        list.innerHTML = '';

        if (data.length === 0) {

            list.innerHTML =
                '<li>No students enrolled in this course.</li>';

            return;
        }

        data.forEach(student => {

            const li =
                document.createElement('li');

            li.textContent =
                `${student.name} - ${student.id}`;

            list.appendChild(li);

        });

    } catch (error) {

        console.error('Error:', error);

        alert(
            'An error occurred while loading enrolled students.'
        );

    }
}


// =====================================================
// INITIALIZE COURSE PAGE
// =====================================================

if (window.location.pathname.endsWith('courses.html')) {

    window.addEventListener('DOMContentLoaded', async () => {

        await loadStudentsForDropdown();
        await listCourses();

    });

}