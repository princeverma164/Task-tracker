# Task Tracker (Node.js + Express + MongoDB + HTML/CSS)

A full stack task tracker with:
- JWT-based user authentication
- CRUD APIs for tasks
- Simple frontend using plain HTML, CSS, and JavaScript

## Folder Structure

```text
task tracker/
|-- config/
|   `-- db.js
|-- controllers/
|   |-- authController.js
|   `-- taskController.js
|-- middleware/
|   `-- authMiddleware.js
|-- models/
|   |-- Task.js
|   `-- User.js
|-- public/
|   |-- app.js
|   |-- index.html
|   `-- style.css
|-- routes/
|   |-- authRoutes.js
|   `-- taskRoutes.js
|-- .env.example
|-- .gitignore
|-- package.json
|-- README.md
`-- server.js
```

## Backend Features

### Auth (JWT)
- `POST /api/auth/register` - register user and return JWT token
- `POST /api/auth/login` - login user and return JWT token

### Task CRUD (Protected)
Use header:

```http
Authorization: Bearer <token>
```

- `GET /api/tasks` - get all tasks for logged-in user
- `POST /api/tasks` - create task
- `PUT /api/tasks/:id` - update task
- `DELETE /api/tasks/:id` - delete task

## Task Request Body

```json
{
  "title": "Finish backend",
  "description": "Complete task routes",
  "status": "pending",
  "dueDate": "2026-03-10"
}
```

`status` can be: `pending`, `in-progress`, `completed`

## Run Instructions

1. Install dependencies:

```bash
npm install
```

2. Create `.env` file from `.env.example`:

```bash
cp .env.example .env
```

If you are on Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Update `.env` values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/task_tracker
JWT_SECRET=your_super_secret_key
```

4. Start MongoDB locally (or use MongoDB Atlas connection string for `MONGO_URI`).

5. Run server:

```bash
npm run dev
```

or

```bash
npm start
```

6. Open app in browser:

```text
http://localhost:5000
```

## Notes
- Frontend is served by Express from the `public/` folder.
- Tokens are stored in browser `localStorage`.
- Each user only accesses their own tasks.
