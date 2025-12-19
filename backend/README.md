# LearnHub Backend

This is the backend server for the LearnHub E-Learning Platform, built with Node.js and Express.

## Core Components

- **Controllers:** Logic for handling API requests (`/backend/controller`).
- **Routes:** API endpoint definitions (`/backend/routes`).
- **Middleware:** Authentication and error handling (`/backend/middleware.js`).
- **Config:** Database connection and environment settings (`/backend/config`).
- **Scripts:** Utility scripts for database initialization and testing (`/backend/scripts`).

## Technical Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT (JSON Web Tokens)

## Getting Started

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Setup:**
   Create a `.env` file based on `.env.example`:
   ```env
   PORT=5000
   DB_URL=postgresql://user:password@localhost:5432/learnhub
   JWT_SECRET=your_jwt_secret
   ```

3. **Database Initialization:**
   Run the initialization script:
   ```bash
   node scripts/init-db.js
   ```

4. **Run the server:**
   ```bash
   npm run dev
   ```

## API Endpoints Summary

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - User login
- `GET /api/courses` - List all courses
- `POST /api/courses` - Create a new course (Instructor only)
- `POST /api/courses/:id/enroll` - Enroll in a course (Student only)
