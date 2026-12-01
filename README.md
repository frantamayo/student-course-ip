# Student Course API

A small Flask app with a REST API and web pages for managing students, courses, enrollments and announcements. Data is stored in memory and resets when the server restarts.

## Setup

```bash
pip install -r requirements.txt
python app.py
```

Open [127.0.0.1](http://127.0.0.1:5000)

## Pages

| Route | Page |
|-------|------|
| `/` | Home and stats |
| `/students` | Manage students |
| `/courses` | Manage courses |
| `/enrollment` | Enroll students in courses |
| `/announcement` | Post and view announcements |

## REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/students` | List / create students |
| GET/PUT/DELETE | `/api/students/<id>` | Get / update / delete a student |
| GET/POST | `/api/courses` | List / create courses |
| GET/PUT/DELETE | `/api/courses/<id>` | Get / update / delete a course |
| GET/POST | `/api/enrollments` | List / create enrollments |
| DELETE | `/api/enrollments/<id>` | Remove an enrollment |
| GET/POST | `/api/announcements` | List / post announcements |
| GET | `/api/stats` | Counts overview |

## Example

```bash
curl -X POST [127.0.0.1](http://127.0.0.1:5000/api/students) \
  -H "Content-Type: application/json" \
  -d '{"name": "Ana Cruz", "email": "ana@example.com"}'
```
