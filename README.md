# Relay Event-App

A sophisticated, real-time event management and audience engagement platform. This application allows hosts to create events, manage participants, and facilitate live Q&A sessions with an elegant, modern interface.

## Key Features

### Event Management
- Public and Private Events: Create events with unique join codes.
- Role-Based Access: Five distinct user roles: Superadmin, Host, Organizer, Participant, and Anonymous.
- Co-Hosting: Add multiple organizers to help manage your event.

### Live Engagement
- Real-time Q&A: Participants can ask questions in real-time.
- Anonymous Questions: Option for participants to stay anonymous.
- Live Updates: Powered by Socket.io for instant interaction without page refreshes.

### Security and Auth
- Robust Authentication: Secure registration and login with confirmed email verification.
- JWT Protection: Secure API endpoints and state management.
- Confirmed Flow: Fixed confirmation race conditions for a smooth onboarding experience.

### DevOps and Modern Stack
- CI/CD Pipeline: Fully automated linting, building, and Docker image publishing via GitHub Actions.
- Containerized: Ready for production with Docker and Docker Compose.
- Elegant UI: Built with Tailwind CSS v4 using a sophisticated Slate and Teal color palette.

---

## Tech Stack

**Backend:**
- Node.js and Express
- MongoDB (Mongoose)
- Socket.io (Real-time)
- Passport.js (Auth)
- Swagger (API Documentation)

**Frontend:**
- React 19 (Vite)
- TypeScript
- TanStack Router and Query
- Tailwind CSS v4
- Framer Motion (Animations)

---

## Getting Started

### Prerequisites
- Node.js 22+
- MongoDB (Running locally or via Docker)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd event-app
   ```

2. **Setup Backend:**
   ```bash
   cd backend
   npm install
   # Create a .env file based on the provided configuration
   npm run seed    # To populate the database with test users
   npm run dev
   ```

3. **Setup Frontend:**
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

### Running with Docker (Recommended)

To spin up the entire production-ready stack (Frontend, Backend, and MongoDB):

```bash
docker-compose -f docker-compose.prod.yml up --build
```

The app will be available at:
- Frontend: http://localhost:80 (or http://localhost:5173 in dev)
- Backend API: http://localhost:5000
- API Docs: http://localhost:5000/api-docs

---

## Seeding and Test Users

To quickly test the application, use the following sample accounts (after running npm run seed):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Superadmin** | superadmin@relay.local | superadmin |
| **Host** | host@relay.local | host123 |
| **Participant** | participant1@relay.local | participant123 |

---

## CI/CD Pipeline

The project includes a GitHub Actions workflow located in .github/workflows/ci-cd.yml:
- CI Stage: Runs on all PRs to verify linting and successful builds.
- CD Stage: Builds Docker images and pushes them to GitHub Container Registry on every merge to main.
