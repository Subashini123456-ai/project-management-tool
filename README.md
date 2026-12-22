# TaskFlow – Project Management Tool

A MERN-stack project management tool. Users can create projects, add team members, create and assign tasks, set deadlines and track progress.

## Features
- Register / login (JWT authentication, bcrypt password hashing)
- Create projects with description and deadline
- Add team members by email
- Create tasks with assignee, due date and priority (Low / Medium / High)
- Task board: To Do, In Progress, Done (change status, assignee and due date any time)
- Progress bar per project (% of tasks done), overdue tasks highlighted in red
- Responsive layout (mobile friendly)

## Tech stack
React (Vite) · Node.js + Express · MongoDB (Mongoose)

## Run locally
**Backend**
```
cd server
npm install
cp .env.example .env      # fill MONGO_URI and JWT_SECRET
npm run dev
```
**Frontend**
```
cd client
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm run dev
```
Open http://localhost:5173

## API
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Sign up / log in |
| GET, POST | /api/projects | List my projects (with progress) / create |
| GET, PUT, DELETE | /api/projects/:id | Project details + tasks / update / delete |
| POST | /api/projects/:id/members | Add member by email |
| POST | /api/projects/:id/tasks | Create task |
| PUT, DELETE | /api/projects/:id/tasks/:taskId | Update / delete task |

## Deployment (all free)
1. **Database** – create a free cluster on MongoDB Atlas, create a DB user, allow network access `0.0.0.0/0`, copy the connection string.
2. **Backend** – deploy the `server` folder on Render (Web Service, root directory `server`, build `npm install`, start `npm start`). Add env vars `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL).
3. **Frontend** – deploy the `client` folder on Vercel or Netlify (root directory `client`, framework Vite). Add env var `VITE_API_URL=https://<your-render-app>.onrender.com/api`.
4. **GitLab** – push this repository to GitLab (see below).

## Push to GitLab
```
git init
git add .
git commit -m "Project management tool - MERN"
git branch -M main
git remote add origin https://gitlab.com/<your-username>/project-management-tool.git
git push -u origin main
```
