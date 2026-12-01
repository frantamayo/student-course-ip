async function api(url, method = "GET", body = null) {
  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function showMsg(text, ok = true) {
  const el = document.getElementById("msg");
  if (!el) return;
  el.textContent = text;
  el.className = "msg " + (ok ? "ok" : "err");
  setTimeout(() => (el.className = "msg"), 3000);
}

function esc(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

/* Students */
async function loadStudents() {
  const tbody = document.getElementById("students-body");
  if (!tbody) return;
  const students = await api("/api/students");
  tbody.innerHTML = students.map(s => `
    <tr><td>${s.id}</td><td>${esc(s.name)}</td><td>${esc(s.email)}</td>
    <td><button class="danger" onclick="deleteStudent(${s.id})">Delete</button></td></tr>`).join("");
}
async function addStudent(e) {
  e.preventDefault();
  try {
    await api("/api/students", "POST", {
      name: document.getElementById("s-name").value,
      email: document.getElementById("s-email").value,
    });
    e.target.reset(); showMsg("Student added"); loadStudents();
  } catch (err) { showMsg(err.message, false); }
}
async function deleteStudent(id) {
  try { await api(`/api/students/${id}`, "DELETE"); showMsg("Student deleted"); loadStudents(); }
  catch (err) { showMsg(err.message, false); }
}

/* Courses */
async function loadCourses() {
  const tbody = document.getElementById("courses-body");
  if (!tbody) return;
  const courses = await api("/api/courses");
  tbody.innerHTML = courses.map(c => `
    <tr><td>${c.id}</td><td>${esc(c.title)}</td><td>${esc(c.instructor)}</td><td>${c.credits}</td>
    <td><button class="danger" onclick="deleteCourse(${c.id})">Delete</button></td></tr>`).join("");
}
async function addCourse(e) {
  e.preventDefault();
  try {
    await api("/api/courses", "POST", {
      title: document.getElementById("c-title").value,
      instructor: document.getElementById("c-instructor").value,
      credits: parseInt(document.getElementById("c-credits").value, 10),
    });
    e.target.reset(); showMsg("Course added"); loadCourses();
  } catch (err) { showMsg(err.message, false); }
}
async function deleteCourse(id) {
  try { await api(`/api/courses/${id}`, "DELETE"); showMsg("Course deleted"); loadCourses(); }
  catch (err) { showMsg(err.message, false); }
}

/* Enrollment */
async function loadEnrollmentForm() {
  const sSel = document.getElementById("e-student");
  const cSel = document.getElementById("e-course");
  if (!sSel || !cSel) return;
  const [students, courses] = await Promise.all([api("/api/students"), api("/api/courses")]);
  sSel.innerHTML = students.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
  cSel.innerHTML = courses.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join("");
  loadEnrollments();
}
async function loadEnrollments() {
  const tbody = document.getElementById("enroll-body");
  if (!tbody) return;
  const list = await api("/api/enrollments");
  tbody.innerHTML = list.map(en => `
    <tr><td>${esc(en.student_name)}</td><td>${esc(en.course_title)}</td>
    <td><button class="danger" onclick="unenroll(${en.id})">Remove</button></td></tr>`).join("");
}
async function enroll(e) {
  e.preventDefault();
  try {
    await api("/api/enrollments", "POST", {
      student_id: parseInt(document.getElementById("e-student").value, 10),
      course_id: parseInt(document.getElementById("e-course").value, 10),
    });
    showMsg("Enrolled"); loadEnrollments();
  } catch (err) { showMsg(err.message, false); }
}
async function unenroll(id) {
  try { await api(`/api/enrollments/${id}`, "DELETE"); showMsg("Enrollment removed"); loadEnrollments(); }
  catch (err) { showMsg(err.message, false); }
}

/* Announcements */
async function loadAnnouncements() {
  const box = document.getElementById("announcements");
  if (!box) return;
  const list = await api("/api/announcements");
  box.innerHTML = list.length ? list.map(a => `
    <div class="announcement"><strong>${esc(a.title)}</strong>
    <p>${esc(a.message)}</p><small>${esc(a.created_at)}</small></div>`).join("")
    : "<p>No announcements yet.</p>";
}
async function addAnnouncement(e) {
  e.preventDefault();
  try {
    await api("/api/announcements", "POST", {
      title: document.getElementById("a-title").value,
      message: document.getElementById("a-message").value,
    });
    e.target.reset(); showMsg("Announcement posted"); loadAnnouncements();
  } catch (err) { showMsg(err.message, false); }
}

/* Home stats */
async function loadStats() {
  const el = document.getElementById("stats");
  if (!el) return;
  const s = await api("/api/stats");
  el.innerHTML = `<p>Students: <b>${s.students}</b> | Courses: <b>${s.courses}</b> | Enrollments: <b>${s.enrollments}</b></p>`;
}

document.addEventListener("DOMContentLoaded", () => {
  loadStudents(); loadCourses(); loadEnrollmentForm(); loadAnnouncements(); loadStats();
  const bind = (id, fn) => { const f = document.getElementById(id); if (f) f.addEventListener("submit", fn); };
  bind("student-form", addStudent);
  bind("course-form", addCourse);
  bind("enroll-form", enroll);
  bind("announcement-form", addAnnouncement);
});
