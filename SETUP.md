# Quick Setup Guide

## Prerequisites
- Node.js (v16 or higher) - [Download](https://nodejs.org/)
- MongoDB - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier)

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm run install:all
```

This will install dependencies for:
- Root package (concurrently for running both servers)
- Server (Express backend)
- Client (Next.js frontend)

### 2. Set Up MongoDB

**Option A: Local MongoDB**
- Install MongoDB locally
- Start MongoDB service
- Default connection: `mongodb://localhost:27017/urlshortener`

**Option B: MongoDB Atlas (Cloud)**
- Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a cluster
- Get your connection string
- Replace `<password>` with your database password

### 3. Configure Environment Variables

**Backend (server/.env)**
```bash
# Copy the example file
cp server/env.example server/.env

# Edit server/.env with your values:
PORT=5000
MONGODB_URI=mongodb://localhost:27017/urlshortener
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/urlshortener?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
BASE_URL=http://localhost:5000
```

**Frontend (client/.env.local)**
```bash
# Create client/.env.local
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Start the Application

**Development Mode (both servers)**
```bash
npm run dev
```

This starts:
- Backend server on http://localhost:5000
- Frontend server on http://localhost:3000

**Or run separately:**

Terminal 1 (Backend):
```bash
npm run dev:server
```

Terminal 2 (Frontend):
```bash
npm run dev:client
```

### 5. Access the Application

- Open your browser and go to: http://localhost:3000
- Start creating short URLs!

## Troubleshooting

### MongoDB Connection Issues
- Make sure MongoDB is running (if using local)
- Check your connection string in `server/.env`
- For MongoDB Atlas, ensure your IP is whitelisted

### Port Already in Use
- Change `PORT` in `server/.env` to a different port (e.g., 5001)
- Update `NEXT_PUBLIC_API_URL` in `client/.env.local` accordingly

### Module Not Found Errors
- Make sure you ran `npm run install:all`
- Try deleting `node_modules` and reinstalling:
  ```bash
  rm -rf node_modules server/node_modules client/node_modules
  npm run install:all
  ```

### CORS Errors
- Ensure backend is running before frontend
- Check that `NEXT_PUBLIC_API_URL` matches your backend URL

## Production Deployment

### Build for Production
```bash
# Build frontend
cd client
npm run build
npm start
```

### Environment Variables for Production
- Set `BASE_URL` to your production domain
- Use a strong `JWT_SECRET`
- Use a production MongoDB connection string
- Set appropriate CORS origins

## Next Steps

1. Create your first short URL on the homepage
2. Sign up for an account to access full features
3. View analytics for your links
4. Manage all your URLs from the dashboard

Enjoy your URL shortener! 🚀

