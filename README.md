# MCMS - Microfinance Collection Management System

A multi-tenant web application for managing microfinance collections, loans, and agents.

## Tech Stack

### Frontend
- Angular 21
- Tailwind CSS 3.4
- TypeScript

### Backend
- Node.js + Express
- Prisma ORM
- PostgreSQL

## Features

- Multi-tenant architecture
- User authentication & authorization
- Dashboard with collection stats
- Customer management
- Loan management
- Collection tracking
- Agent management
- Reports
- Theme customization (Light/Dark mode, 8 color themes)

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Backend Setup
```bash
cd backend
npm install
npx prisma generate
npm run dev
```

## License

MIT
