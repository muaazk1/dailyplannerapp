# Daily Planner App

A full-stack web application for managing daily tasks with user authentication, date based task filtering, and live weather forecasts.

**Live Deployed App:** https://dailyplannerapp-cjns.onrender.com

## Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/muaazk1/dailyplannerapp
cd dailyplannerapp
```

### 2. Install Dependencies
Install the project dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory (`dailyplannerapp/.env`) and add the following variables:
```env
DATABASE_URL='postgresql://username:password@host/dbname?sslmode=require'
SESSION_SECRET=your_random_secret_key
```

### 4. Database Setup
Create an empty PostgreSQL database and paste the connection string into `DATABASE_URL` in your `.env` file. On server startup, `db.js` automatically creates the required `users` and `tasks` tables if they do not already exist.

### 5. Build and Run the Application
Build the React frontend into the `public/` directory and start the Express server:
```bash
npm run build
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Reflection Write-Up

### Design Choices
* **Frontend Framework (React + Vite):** A daily planner requires live UI updates such as adding tasks, checking items off, switching dates, and editing tasks. I chose React because it made it much easier to manage those changing states cleanly without having to reload the entire page.
* **Backend Structure (Node.js + Express):** I chose Express because it allowed me to split the backend into separate `routes/`, `controllers/`, and `models/` folders, keeping the project organized. Instead of putting database queries and request checks into one giant `server.js` file, each file has one clear job, making bugs much easier to find.
* **Database Schema (PostgreSQL):** PostgreSQL was a good choice for my app because every task belongs to a specific user and a specific date. I set up two tables `users` and `tasks` linked by a `user_id` key so each user's tasks stay private to their account and can be queried cleanly by date.

### Challenges
One of my biggest challenges was keeping the React frontend and PostgreSQL database in sync during edits and refreshes. I had to make sure that when a user adds, edits, or checks off a task, the UI updates immediately while saving the changes permanently to the right user's account. I solved this by testing each `GET`, `POST`, `PUT`, and `DELETE` route step-by-step and updating the React task list right after each successful server response.

Another challenge that I faced was that at first, I needed a way to ensure logged-in users could only view, edit, or delete their own tasks. I fixed this by adding a `user_id` column to the `tasks` table, reading the logged-in user's id from the `express-session` session in each controller, and including `user_id` in the `WHERE` part of the SQL queries in the task model. 

### Learning Outcomes
Through this project, I gained hands-on experience building a full-stack application from designing a PostgreSQL database schema to building RESTful `GET`, `POST`, `PUT`, and `DELETE` endpoints and connecting them to a React frontend. I also learned how to manage environment variables, handle session-based authentication, and deploy a full-stack app to production.

### Future Work
Add color-coded labels or priority filters (e.g., Work, School, Personal) to help organize busy days. I would also like to support repeating daily or weekly tasks automatically without manually re-entering them.
