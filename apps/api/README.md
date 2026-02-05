# @lsf/api

The backend engine for the Location-Based Social Feed, built with Node.js, Express, and Prisma.

## 🚀 Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Validation**: Zod
- **Type Safety**: TypeScript & shared @lsf/types
- **Logging**: Morgan

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL instance

### Setup
1. Copy the example env file:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Run Prisma migrations:
   ```bash
   npx prisma migrate dev
   ```
4. Seed the database with sample NYC posts:
   ```bash
   pnpm seed
   ```

### Development
```bash
pnpm dev
```

### Production
1. **Build**: `pnpm build`
2. **Start**: `NODE_ENV=production node dist/index.js`

## 📖 API Documentation
Once the server is running, you can access the interactive Swagger UI at:
- **Local**: `http://localhost:3000/api-docs`

### Auth
- `POST /api/auth/signup`: Create new account
- `POST /api/auth/login`: Authenticate and get tokens
- `GET /api/auth/me`: Get current user info (Protected)

### Posts
- `GET /api/posts/nearby`: Fetch posts sorted by distance (Protected)
  - Query Params: `latitude`, `longitude`, `radius` (km), `page`, `limit`
- `POST /api/posts`: Create a new location-based post (Protected)
- `GET /api/posts/:id`: Get full post details (Protected)

## 🧪 Testing
```bash
pnpm test
```

## 🚀 Deployment
This API is designed to be easily deployable to platforms like Render, Railway, or Heroku. 

1. Ensure `DATABASE_URL` and `JWT_SECRET` are set in the production environment.
2. Run `npx prisma migrate deploy` to apply migrations to your production database.
3. Use the root monorepo build command to ensure `@lsf/types` is built first.
