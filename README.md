# EduClass - Online Classroom Management System

EduClass is a MERN stack web application where **teachers** create classes, post announcements, set assignments and give marks, and **students** join classes with a code, comment on posts, submit work and see their grades.

Flow: **Login -> Dashboard -> Classes -> Classroom -> Posts / Assignments -> Comments / Submission -> Grades**

Everything works end to end: React -> Express API -> MongoDB. No fake frontend data.

## Technologies

```text
React (Vite), JavaScript, CSS, React Router, Lucide icons
Node.js, Express.js
MongoDB, Mongoose
JWT (jsonwebtoken), bcrypt (bcryptjs), Multer (file upload)
```

## Requirements

* Node.js 18 or newer
* MongoDB: either MongoDB installed locally, or a free MongoDB Atlas account

## Installation

From the `EduClass` folder:

```bash
npm run install-all
```

This installs the packages for the root, `server` and `client`.
Or do it by hand:

```bash
cd server && npm install
cd ../client && npm install
cd .. && npm install        # only needed for the "npm run dev" shortcut
```

## MongoDB Setup

**Option A - Local MongoDB:** install MongoDB Community Server and start it. The default value already in `server/.env` works:

```text
MONGO_URI=mongodb://127.0.0.1:27017/educlass
```

**Option B - MongoDB Atlas (cloud):**
1. Create a free cluster at mongodb.com/atlas.
2. Create a database user (username + password).
3. In Network Access, allow your IP address.
4. Click Connect -> Drivers and copy the connection string.
5. Paste it in `server/.env` and add the database name:

```text
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/educlass
```

## Environment Variables

`server/.env` (a copy of `server/.env.example`):

```text
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

* `MONGO_URI` - where your database is
* `JWT_SECRET` - any long random text, used to sign login tokens. Never share it.
* `PORT` - the backend port (the React dev server expects 5000)

## Deploying to Vercel

The root `vercel.json` deploys `client` and `server` as separate services. The client is public at `/`; the server is reached through `/api/*` rewrites. Submission files use private Vercel Blob storage in production and remain available only to the submitting student and the assignment's teacher.

1. Import this repository into Vercel.
2. Set `MONGO_URI` and `JWT_SECRET` in the Vercel project's environment variables.
3. Create a **private** Blob store and connect it to the Vercel project. The server uses Vercel's runtime authentication for Blob access; do not expose the Blob token to the client.
4. Deploy the project. Local development continues to save files under `server/uploads`.

MongoDB Atlas must allow connections from the deployed server. Files uploaded to `server/uploads` before deployment are local and are not migrated to Blob automatically.

## Demo Data

Run this once (it **clears the database** and adds sample data):

```bash
npm run seed
```

It creates 4 users, 2 classes (codes `EDU-8F92` and `EDU-3C71`), 3 posts with comments, 3 assignments, 4 submissions (one already graded) and notifications.

| Role | Email | Password |
| --- | --- | --- |
| Teacher | teacher@educlass.com | 123456 |
| Student | student@educlass.com | 123456 |

(Extra students: ali@educlass.com and sara@educlass.com, same password.)
The login page also has "Teacher / Student" shortcuts that fill the demo details.

## Running the Project

Easiest way, from the `EduClass` folder:

```bash
npm run dev
```

Or in two terminals:

```bash
# Terminal 1 - backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 - frontend (http://localhost:5173)
cd client
npm run dev
```

Open **http://localhost:5173**. The Vite dev server forwards `/api` and `/uploads` calls to the Express server (see `client/vite.config.js`), so the frontend can just call `fetch('/api/classes')`.

## Try it out (viva walkthrough)

1. Login as the teacher -> Dashboard -> open *Web Development* -> publish a post and create an assignment.
2. Log out, login as the student -> Join Class (try your own new class code) -> comment on a post -> open an assignment -> submit text and/or a file.
3. Back as the teacher -> Submissions -> Grade (marks + feedback).
4. As the student -> Grades page shows marks, percentage and status. The bell icon shows notifications.

## Folder Structure

```text
EduClass/
├── client/                 React frontend
│   ├── src/
│   │   ├── components/     Small reusable pieces (Sidebar, ClassCard, PostCard, ...)
│   │   ├── pages/          One file per page (Login, Dashboard, Classroom, ...)
│   │   ├── services/       api.js (backend calls), AppContext.jsx (login + toasts), helpers.js
│   │   ├── App.jsx         All routes
│   │   ├── main.jsx        Starts React
│   │   └── index.css       All styling
│   └── vite.config.js      Dev server + proxy to the backend
├── server/                 Express backend
│   ├── models/             Mongoose schemas (User, Class, Post, Comment, Assignment, Submission, Notification)
│   ├── controllers/        The logic of each feature
│   ├── routes/             URL -> controller mapping
│   ├── middleware/         JWT check, role check, file upload, error wrapper
│   ├── utils/              access check + notification helper
│   ├── uploads/            Files uploaded by students
│   ├── seed.js             Demo data
│   └── server.js           Starts the server
└── README.md
```

## REST API

| Method | URL | Who | Purpose |
| --- | --- | --- | --- |
| POST | /api/auth/register | public | Create account |
| POST | /api/auth/login | public | Login, returns JWT |
| GET | /api/users/profile | logged in | Get profile |
| PUT | /api/users/profile | logged in | Edit name / info |
| GET | /api/classes | logged in | My classes |
| POST | /api/classes | teacher | Create class |
| GET | /api/classes/:id | member | Class details + people |
| POST | /api/classes/join | student | Join with class code |
| GET | /api/posts/:classId | member | Class posts |
| POST | /api/posts | teacher | Publish post |
| DELETE | /api/posts/:id | teacher (owner) | Delete post |
| GET | /api/comments/:postId | member | Post comments |
| POST | /api/comments | member | Add comment |
| GET | /api/assignments | logged in | All my assignments |
| GET | /api/assignments/:classId | member | Assignments of a class |
| GET | /api/assignments/single/:id | member | One assignment |
| POST | /api/assignments | teacher | Create assignment |
| GET | /api/submissions | logged in | Student: mine. Teacher: all for my assignments |
| POST | /api/submissions | student | Submit (text + optional file) |
| GET | /api/submissions/:id/file | submission owner or assignment teacher | Download a submission file |
| GET | /api/submissions/:assignmentId | teacher (owner) | Submissions of one assignment |
| PUT | /api/submissions/:id/grade | teacher (owner) | Save marks + feedback |
| GET | /api/dashboard | logged in | Dashboard numbers |
| GET / PUT | /api/notifications, /api/notifications/read | logged in | Notifications |

## Security

* Passwords are hashed with bcrypt, never stored as plain text and never sent back.
* JWT login token (7 days) sent in the `Authorization: Bearer ...` header.
* Protected API routes plus role checks (teacher / student) and ownership checks (a teacher can only change their own classes).
* Secrets live in `.env`, which is not committed to Git.
* Private frontend pages redirect to Login when there is no token.

## Notes

* Uploaded files are saved in `server/uploads` (max 5 MB each).
* A student can submit an assignment once.
* Notifications are plain database records, loaded when you click the bell (no real-time system).
