---
description: how to deploy the application (Backend & Database)
---

# Deploying the Location-Based Social Feed

This guide outlines the steps to deploy the LSF Backend and Database to a production environment.

## 🗄️ 1. Database Deployment (PostgreSQL)

You can use managed PostgreSQL services like **AWS RDS**, **DigitalOcean Databases**, or **Railway/Render**'s internal databases.

1. Provision a PostgreSQL instance.
2. Obtain the connection string (e.g., `postgresql://user:password@host:port/dbname?sslmode=require`).
3. Ensure the database allows connections from your application server's IP or through a VPC.

## 🚀 2. Backend Deployment (Node.js/Express)

### Option A: Railway / Render (Easiest)
1. Link your GitHub repository.
2. Set the **Root Directory** to `apps/api`.
3. Set the **Build Command**: `pnpm install && pnpm --filter @lsf/types build && pnpm run build`
4. Set the **Start Command**: `pnpm run start` (Make sure `package.json` has a `start` script pointing to `node dist/index.js`).
5. Configure **Environment Variables**:
   - `DATABASE_URL`: Your production DB string.
   - `JWT_SECRET`: A long, unique random string.
   - `NODE_ENV`: `production`
   - `PORT`: `3000` (or as required by the host).

### Option B: Docker / VPS
1. Create a `Dockerfile` in `apps/api`.
2. Build the image: `docker build -t lsf-api .`
3. Run with environment variables: `docker run -e DATABASE_URL=... -p 3000:3000 lsf-api`

## ⚙️ 3. Post-Deployment Checks
1. **Migrations**: After the first deployment, run `npx prisma migrate deploy` to sync the production schema.
2. **Health Check**: Verify `https://your-api-url/health` returns `{ "status": "ok" }`.

## 📱 4. Mobile App Distribution

### Android
1. Generate an upload key: `keytool -genkeypair -v -storepass password ...`
2. Update `android/app/build.gradle` with signing configurations.
3. Build the AAB: `cd apps/mobile/android && ./gradlew bundleRelease`
4. Upload to **Google Play Console**.

### iOS
1. Connect to an Apple ID in Xcode.
2. Product > Archive.
3. Distribute App through **TestFlight** or **App Store Connect**.

---

// turbo-all
## Automation Workflow
1. Commit all changes: `git add . && git commit -m "Prepare for deployment"`
2. Push to main: `git push origin main`
3. CI/CD will trigger automated tests.
