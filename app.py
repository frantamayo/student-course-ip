from datetime import datetime
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

students = []
courses = []
enrollments = []
announcements = []
counters = {"student": 1, "course": 1, "enrollment": 1, "announcement": 1}


def next_id(kind):
    value = counters[kind]
    counters[kind] += 1
    return value


def error(message, code=400):
    return jsonify({"error": message}), code


def find(collection, item_id):
    return next((i for i in collection if i["id"] == item_id), None)


# ---------- Pages ----------
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/students")
def students_page():
    return render_template("students.html")


@app.route("/courses")
def courses_page():
    return render_template("courses.html")


@app.route("/enrollment")
def enrollment_page():
    return render_template("enrollment.html")


@app.route("/announcement")
def announcement_page():
    return render_template("announcement.html")


# ---------- Students ----------
@app.route("/api/students", methods=["GET", "POST"])
def students_api():
    if request.method == "GET":
        return jsonify(students)
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    if not name or not email:
        return error("Name and email are required")
    if any(s["email"].lower() == email.lower() for s in students):
        return error("Email already exists", 409)
    student = {"id": next_id("student"), "name": name, "email": email}
    students.append(student)
    return jsonify(student), 201


@app.route("/api/students/<int:sid>", methods=["GET", "PUT", "DELETE"])
def student_api(sid):
    student = find(students, sid)
    if not student:
        return error("Student not found", 404)
    if request.method == "GET":
        return jsonify(student)
    if request.method == "PUT":
        data = request.get_json(silent=True) or {}
        student["name"] = (data.get("name") or student["name"]).strip()
        student["email"] = (data.get("email") or student["email"]).strip()
        return jsonify(student)
    students.remove(student)
    enrollments[:] = [e for e in enrollments if e["student_id"] != sid]
    return jsonify({"message": "Deleted"})


# ---------- Courses ----------
@app.route("/api/courses", methods=["GET", "POST"])
def courses_api():
    if request.method == "GET":
        return jsonify(courses)
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    instructor = (data.get("instructor") or "").strip()
    credits = data.get("credits")
    if not title or not instructor or not isinstance(credits, int) or credits < 1:
        return error("Title, instructor and a valid credits number are required")
    course = {"id": next_id("course"), "title": title,
              "instructor": instructor, "credits": credits}
    courses.append(course)
    return jsonify(course), 201


@app.route("/api/courses/<int:cid>", methods=["GET", "PUT", "DELETE"])
def course_api(cid):
    course = find(courses, cid)
    if not course:
        return error("Course not found", 404)
    if request.method == "GET":
        return jsonify(course)
    if request.method == "PUT":
        data = request.get_json(silent=True) or {}
        course["title"] = (data.get("title") or course["title"]).strip()
        course["instructor"] = (data.get("instructor") or course["instructor"]).strip()
        if isinstance(data.get("credits"), int) and data["credits"] > 0:
            course["credits"] = data["credits"]
        return jsonify(course)
    courses.remove(course)
    enrollments[:] = [e for e in enrollments if e["course_id"] != cid]
    return jsonify({"message": "Deleted"})


# ---------- Enrollments ----------
@app.route("/api/enrollments", methods=["GET", "POST"])
def enrollments_api():
    if request.method == "GET":
        result = []
        for e in enrollments:
            s = find(students, e["student_id"])
            c = find(courses, e["course_id"])
            if s and c:
                result.append({**e, "student_name": s["name"], "course_title": c["title"]})
        return jsonify(result)
    data = request.get_json(silent=True) or {}
    sid, cid = data.get("student_id"), data.get("course_id")
    if not find(students, sid):
        return error("Student not found", 404)
    if not find(courses, cid):
        return error("Course not found", 404)
    if any(e["student_id"] == sid and e["course_id"] == cid for e in enrollments):
        return error("Student already enrolled in this course", 409)
    enrollment = {"id": next_id("enrollment"), "student_id": sid, "course_id": cid}
    enrollments.append(enrollment)
    return jsonify(enrollment), 201


@app.route("/api/enrollments/<int:eid>", methods=["DELETE"])
def enrollment_api(eid):
    enrollment = find(enrollments, eid)
    if not enrollment:
        return error("Enrollment not found", 404)
    enrollments.remove(enrollment)
    return jsonify({"message": "Deleted"})


# ---------- Announcements ----------
@app.route("/api/announcements", methods=["GET", "POST"])
def announcements_api():
    if request.method == "GET":
        return jsonify(list(reversed(announcements)))
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    message = (data.get("message") or "").strip()
    if not title or not message:
        return error("Title and message are required")
    item = {"id": next_id("announcement"), "title": title, "message": message,
            "created_at": datetime.now().strftime("%Y-%m-%d %H:%M")}
    announcements.append(item)
    return jsonify(item), 201


# ---------- Stats ----------
@app.route("/api/stats")
def stats():
    return jsonify({"students": len(students), "courses": len(courses),
                    "enrollments": len(enrollments)})


if __name__ == "__main__":
    app.run(debug=True)
