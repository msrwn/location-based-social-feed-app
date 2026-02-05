# Location-Based Social Feed (LSF)

A modern, full-stack monorepo application for sharing and discovering content based on your current physical location.

## 🌟 Project Overview
LSF allows users to "drop" 500-character posts at their precise GPS coordinates. Other users can discover these posts through a proximity-sorted feed or an interactive map view.

### Key Features
- **Proximity Filtering**: Intelligent backend calculates distances using the Haversine formula.
- **Real-time Map**: Visual content discovery via map clusters and markers.
- **Optimistic UI**: Posts appear instantly in your feed before the server even confirms.
- **Monorepo Architecture**: Shared TypeScript types shared between API and Mobile.

## 🏗️ Architecture Diagram

```mermaid
graph TD
    User((User Device))
    
    subgraph Mobile_App [React Native App]
        UI[UI Components]
        Store[Zustand Stores]
        Service[Services: Location/API]
    end
    
    subgraph Backend_API [Express API]
        Controller[Controllers]
        Auth[JWT Middleware]
        Geo[Geo-Utilities]
    end
    
    DB[(PostgreSQL)]
    
    User <--> UI
    UI <--> Store
    Store <--> Service
    Service <--> Auth
    Auth <--> Controller
    Controller <--> Geo
    Controller <--> DB
```

## 📦 Project Structure
- `apps/api`: Express.js backend with Prisma.
- `apps/mobile`: React Native mobile application.
- `packages/types`: Shared TypeScript interfaces.
- `docs`: Implementation plans and design docs.

## 🛠️ Running Locally

### 1. Prerequisites
- **Node.js**: v18 or later
- **pnpm**: v9 or later
- **PostgreSQL**: Running instance

### 2. Setup
```bash
# Install dependencies
pnpm install

# Setup Backend Environment
cd apps/api
cp .env.example .env
# Edit .env with your local DB credentials

# Run Prisma Migrations & Seed
npx prisma migrate dev
pnpm seed
```

### 3. Execution
- **Backend**: `pnpm --filter @lsf/api dev` (Docs at http://localhost:3000/api-docs)
- **Mobile**:
  - Android: `pnpm --filter @lsf/mobile android`
  - iOS: `pnpm --filter @lsf/mobile ios`

## 🏭 Running in Production

### Backend Build
```bash
cd apps/api
pnpm install
pnpm build
# Run the built server
NODE_ENV=production node dist/index.js
```

### Mobile Build
- **Android**: `cd apps/mobile/android && ./gradlew assembleRelease`
- **iOS**: Archive using Xcode.

## 🚀 Deployment

### Backend & Database
1. **Database**: Provision a PostgreSQL instance (RDS, Render, or Railway).
2. **Environment**: Set `DATABASE_URL` and `JWT_SECRET` in your hosting provider.
3. **Engine**: Deploy the `apps/api` folder. Ensure the build command includes building the `@lsf/types` package first.
4. **Migration**: Run `npx prisma migrate deploy` on your production database.

For detailed deployment steps, see [Deployment Workflow](.agent/workflows/deploy.md).

## 🧪 Quality Assurance
Run tests across the entire monorepo:
```bash
pnpm test
```

## 📜 License
MIT
