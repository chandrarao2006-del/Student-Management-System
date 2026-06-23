document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(registerForm);
            const payload = {
                name: formData.get('name'),
                email: formData.get('email')
            };

            const res = await fetch('/api/students', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                window.location.href = '/students';
            } else {
                const err = await res.json().catch(() => ({}));
                alert(err.error || 'Failed to add student');
            }
        });
    }

    if (document.getElementById('studentsList')) {
        fetchStudents();
    }
});

async function fetchStudents() {
    const res = await fetch('/api/students');
    if (!res.ok) {
        showFlash('Failed to load students');
        return;
    }
    const data = await res.json();
    renderStudents(data);
}

function renderStudents(students) {
    const ul = document.getElementById('studentsList');
    if (!ul) return;
    ul.innerHTML = '';

    if (!students || students.length === 0) {
        ul.innerHTML = '<li>No students registered.</li>';
        return;
    }

    students.forEach((s, i) => {
        const li = document.createElement('li');
        li.innerHTML = `${escapeHtml(s.name)} - ${escapeHtml(s.email)} <button data-id="${i}" class="edit-btn">Edit</button> <button data-id="${i}" class="delete-btn">Delete</button>`;
        ul.appendChild(li);
    });

    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            openEditForm(students[id], id);
        });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = btn.getAttribute('data-id');
            if (!confirm('Are you sure you want to delete this student?')) return;
            const res = await fetch('/api/students/' + id, { method: 'DELETE' });
            if (res.status === 204) {
                showFlash('Student deleted');
                fetchStudents();
            } else {
                const err = await res.json().catch(() => ({}));
                showFlash(err.error || 'Delete failed');
            }
        });
    });
}

function showFlash(msg) {
    const f = document.getElementById('flash');
    if (!f) return;
    f.textContent = msg;
    setTimeout(() => { f.textContent = ''; }, 3000);
}

function escapeHtml(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, function (m) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
}

function openEditForm(student, id) {
    document.getElementById('editForm').style.display = 'block';
    document.getElementById('editName').value = student.name;
    document.getElementById('editEmail').value = student.email;
    document.getElementById('editId').value = id;
}

function cancelEdit() {
    document.getElementById('editForm').style.display = 'none';
}

async function saveEdit() {
    const id = document.getElementById('editId').value;
    const name = document.getElementById('editName').value;
    const email = document.getElementById('editEmail').value;

    if (!name || !email) {
        showFlash('Name and email are required');
        return;
    }

    const res = await fetch('/api/students/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
    });

    if (res.ok) {
        showFlash('Student updated');
        cancelEdit();
        fetchStudents();
    } else {
        const err = await res.json().catch(() => ({}));
        showFlash(err.error || 'Update failed');
    }
}
