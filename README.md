# Personal_ToDo_App

A full-stack, multi-user task manager built with the **MERN** stack (MongoDB, Express.js, React.js, Node.js). Every user signs in to their own account and can only ever see and change their own tasks.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [How Accounts and Private Tasks Work](#how-accounts-and-private-tasks-work)
- [API Reference](#api-reference)
- [Testing the Privacy Rule](#testing-the-privacy-rule)
- [Possible Improvements](#possible-improvements)
- [Author](#author)

---

## Key Features

**Accounts**
- Register, log in and log out, each user with a separate account
- Passwords hashed with bcrypt, sessions handled with JSON Web Tokens (JWT)

**Task management**
- Create, view, edit and delete personal tasks
- Mark tasks as complete or reopen them
- Each task has a title, description, priority (Low / Medium / High) and due date and time

**Task overview**
- Live counts for pending, upcoming, overdue and completed tasks
- Tabs to switch between task groups
- Search by title or description, filter by priority, sort by newest, oldest or due date

**Profile**
- View and update name, email, phone and bio
- Change password (requires the current password)

---

## Tech Stack

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | React.js 18, Vite, React Router                 |
| Backend  | Node.js, Express.js 5                           |
| Database | MongoDB with Mongoose                           |
| Auth     | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`    |
| Other    | `cors`, `dotenv`, `body-parser`, `nodemon` (dev) |

---

## Project Structure

```
.
├── Backend/
│   ├── index.js                  # Express app, middleware, MongoDB connection
│   ├── controller/
│   │   ├── userController.js     # register, login, profile, change password
│   │   └── taskController.js     # task CRUD, search/filter, summary counts
│   ├── middleware/
│   │   └── auth.js               # verifies the JWT and sets req.user
│   ├── model/
│   │   ├── usr_model.js          # User schema (hashed password)
│   │   └── task_model.js         # Task schema (owned by a user)
│   ├── routes/
│   │   ├── usrRoute.js           # /api/auth routes
│   │   └── taskRoute.js          # /api/task routes (login required)
│   ├── .env.example
│   └── package.json
│
└── Frontend/
    ├── index.html
    ├── .env.example
    ├── package.json
    └── src/
        ├── main.jsx, App.jsx     # entry point and routing with route guards
        ├── api.js                # fetch wrapper that attaches the JWT
        ├── AuthContext.jsx       # logged-in user state
        ├── components/           # Navbar, TaskForm, TaskItem
        ├── pages/                # Login, Register, Dashboard, Profile
        └── styles.css
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd <repository-folder>
```

### 2. Run the backend

```bash
cd Backend
npm install
npm run dev               # or: npm start
```


### 3. Run the frontend

Open a second terminal:

```bash
cd Frontend
npm install
cp .env.example .env
npm run dev
```


---

## Environment Variables

Real values are never committed. Copy each `.env.example` to `.env` and fill it in.

**`Backend/.env`**

| Variable         | Description                                           | Example                                   |
| ---------------- | ----------------------------------------------------- | ----------------------------------------- |
| `PORT`           | Port the API listens on (defaults to 8000)            | `8000`                                    |
| `MONGO_URL`      | MongoDB connection string                             | `mongodb://127.0.0.1:27017/personal_todo` |
| `JWT_SECRET`     | Long random string used to sign tokens. Keep private. | `replace_with_a_long_random_string`       |
| `JWT_EXPIRES_IN` | How long a login token stays valid                    | `7d`                                      |
| `CLIENT_ORIGIN`  | Frontend URL allowed by CORS                          | `http://localhost:5173`                   |

**`Frontend/.env`**

| Variable       | Description         | Example                     |
| -------------- | ------------------- | --------------------------- |
| `VITE_API_URL` | Base URL of the API | `http://localhost:8000/api` |

---

## How Accounts and Private Tasks Work

**Accounts**
1. On register or login the backend returns a signed JWT.
2. The frontend stores it and sends it as `Authorization: Bearer <token>` with every request.
3. Passwords are hashed with bcrypt before saving. The password field is excluded from queries by default, so it is never sent back to the client.
4. If a token is missing, invalid or expired, the API returns `401` and the frontend sends the user back to the login page.

**Task privacy (enforced in the backend, not just hidden in the UI)**
- Every task has a required `user` field set from the logged-in user's id (`req.user._id`), never from the request body.
- All task routes sit behind the `protect` middleware, so unauthenticated requests are rejected.
- Every task query includes the owner, for example `Task.findOneAndDelete({ _id, user: req.user._id })`. This covers list, search and filter, summary counts, get, edit, complete and delete.
- Asking for another user's task id returns `404 Task not found`, the same response as for an id that does not exist, so nothing about other users' data is revealed.
- There is no admin role, no task sharing and no assigning tasks to other users, and no endpoint lists all users.

---

## API Reference

Task routes require the header `Authorization: Bearer <token>`.

| Method | Endpoint                 | Auth | Description                                                  |
| ------ | ------------------------ | ---- | ------------------------------------------------------------ |
| GET    | `/api/health`            | No   | Server status check                                          |
| POST   | `/api/auth/register`     | No   | Create an account                                            |
| POST   | `/api/auth/login`        | No   | Log in and receive a token                                   |
| GET    | `/api/auth/me`           | Yes  | Current user                                                 |
| PUT    | `/api/auth/profile`      | Yes  | Update name, email, phone, bio                               |
| PUT    | `/api/auth/password`     | Yes  | Change password                                              |
| GET    | `/api/task`              | Yes  | List own tasks. Query: `status`, `priority`, `search`, `sort` |
| GET    | `/api/task/summary`      | Yes  | Counts of pending, completed, overdue and upcoming tasks     |
| POST   | `/api/task`              | Yes  | Create a task                                                |
| GET    | `/api/task/:id`          | Yes  | Get one of your tasks                                        |
| PUT    | `/api/task/:id`          | Yes  | Edit one of your tasks                                       |
| PATCH  | `/api/task/:id/toggle`   | Yes  | Mark complete or reopen                                      |
| DELETE | `/api/task/:id`          | Yes  | Delete one of your tasks                                     |

Query values: `status` is `pending`, `upcoming`, `overdue` or `completed`. `priority` is `Low`, `Medium` or `High`. `sort` is `newest`, `oldest` or `due`.

---

## Testing the Privacy Rule

1. Register two users, **A** and **B**, in two different browsers (or one normal and one private window).
2. Create tasks as A. Confirm B's dashboard shows none of them.
3. Using an API client such as Postman, copy a task id from A and call `GET`, `PUT`, `PATCH` or `DELETE /api/task/<id>` with B's token. Each returns `404 Task not found`.
4. Call any task route with no token. It returns `401`.

---


## Possible Improvements

- Automated tests for the API and the privacy rules
- Pagination for long task lists
- Email-based password reset
- Deployment (for example Render or Railway for the backend, Vercel or Netlify for the frontend, MongoDB Atlas for the database)

---

## Author

**Priyanka M. Khalkho**
