# Life OS Backend API

A production-ready backend for a "Life OS" mobile application built with Node.js, Express, and Prisma with PostgreSQL.

## Features

- **Authentication**: JWT-based auth with password reset functionality
- **Daily Logging**: Track mood, water intake, sleep, notes, and daily scores
- **Task Management**: Create, update, and complete tasks with logging
- **Habit Tracking**: Build and track habits with streak calculation
- **Fitness**: Exercise library, workout generation, and workout logging
- **Insights**: Daily scores, weekly summaries, and improvement suggestions

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Language**: TypeScript (strict mode)
- **Validation**: Zod
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs

## Project Structure

```
/src
  /modules
    /auth          - Authentication (register, login, password reset)
    /user          - User management
    /task          - Task CRUD and TaskLog
    /habit         - Habit CRUD and HabitLog
    /daily-log     - DailyLog (core module)
    /fitness       - Exercises, workouts, WorkoutLog
    /insight       - Scores, weekly summaries, suggestions
  /shared
    /lib           - Prisma client singleton
    /utils         - Date and scoring utilities
    /types         - Shared TypeScript types
    /constants     - App constants
  /middlewares     - Auth, validation, error handling
  /routes          - Route definitions
  app.ts           - Express app setup
  server.ts        - Server entry point
/prisma
  schema.prisma    - Database schema
  seed.ts          - Exercise seed data
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd life-os-backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Generate Prisma client:
```bash
npm run prisma:generate
```

5. Run database migrations:
```bash
npm run prisma:migrate
```

6. Seed the database with exercises:
```bash
npm run prisma:seed
```

7. Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `POST /api/auth/refresh` - Refresh access token

### Daily Log
- `GET /api/daily-log/today` - Get today's daily log
- `GET /api/daily-log` - Get daily log for a date
- `GET /api/daily-log/range` - Get logs for a date range
- `PATCH /api/daily-log` - Update daily log
- `POST /api/daily-log/water` - Update water intake
- `POST /api/daily-log/mood` - Update mood
- `POST /api/daily-log/notes` - Update notes
- `POST /api/daily-log/sleep` - Update sleep hours

### Tasks
- `GET /api/tasks` - List tasks
- `GET /api/tasks/:id` - Get task by ID
- `POST /api/tasks` - Create task
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/task-log/complete` - Mark task complete

### Habits
- `GET /api/habits` - List habits
- `GET /api/habits/:id` - Get habit by ID
- `GET /api/habits/:id/streak` - Get habit streak
- `POST /api/habits` - Create habit
- `PATCH /api/habits/:id` - Update habit
- `DELETE /api/habits/:id` - Delete habit
- `POST /api/habits/habit-log/complete` - Log habit completion

### Fitness
- `GET /api/fitness/exercises` - List exercises
- `GET /api/fitness/exercises/:id` - Get exercise by ID
- `POST /api/fitness/workout/generate` - Generate workout plan
- `POST /api/fitness/workout/complete` - Log completed workout
- `GET /api/fitness/workouts` - List workout logs
- `DELETE /api/fitness/workouts/:id` - Delete workout log

### Insights
- `GET /api/insights/score` - Get daily score
- `GET /api/insights/weekly` - Get weekly summary
- `GET /api/insights/suggestions` - Get improvement suggestions
- `GET /api/insights/streaks` - Get habit streaks

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment | development |
| PORT | Server port | 3000 |
| DATABASE_URL | PostgreSQL connection string | - |
| JWT_SECRET | JWT signing secret | - |
| JWT_REFRESH_SECRET | Refresh token secret | - |
| FRONTEND_URL | Frontend URL for password reset | http://localhost:3001 |
| CORS_ORIGIN | CORS allowed origins | * |

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:seed` - Seed database with exercises
- `npm run prisma:studio` - Open Prisma Studio
- `npm run lint` - Run ESLint
- `npm run typecheck` - Check TypeScript types

## Architecture Notes

This backend follows a modular monolith architecture:

1. **Clean Architecture**: Controllers handle HTTP, Services contain business logic
2. **Modular Design**: Each feature is self-contained in its module folder
3. **Easy Migration**: Modules can be extracted to microservices later
4. **DailyLog as Core**: All activities (tasks, habits, workouts) link to DailyLog

## License

ISC




# lifeos-backend
# life-os-backend
