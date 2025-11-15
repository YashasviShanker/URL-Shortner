# URL Shortener with Click Analytics

A full-stack URL shortener application with comprehensive click analytics, built with Next.js, Express, and MongoDB.

## Features

### Core Features
- ✅ URL Shortening with 6-8 character slugs
- ✅ Custom alias support
- ✅ Fast redirection (< 100ms target)
- ✅ Comprehensive click tracking:
  - Timestamp
  - Device type (mobile/desktop/tablet)
  - Browser and OS detection
  - Approximate location (city/country)
  - Referral source
  - Unique vs total clicks

### Analytics Dashboard
- Total and unique click counts
- Clicks over time (line chart)
- Top locations
- Device breakdown (pie chart)
- Browser and OS statistics
- Referral source tracking
- Recent clicks table

### User Features
- Guest users: Create short URLs with limited analytics (24 hours)
- Registered users: Full dashboard, manage multiple links, full analytics history
- Authentication: JWT-based secure login/registration

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS, Recharts
- **Backend**: Node.js, Express
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Click Tracking**: UAParser.js, GeoIP-lite

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   cd "URL shortner"
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Configure environment variables**

   Create `server/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/urlshortener
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   BASE_URL=http://localhost:5000
   ```

   Create `client/.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

4. **Start MongoDB**
   - Local: Make sure MongoDB is running on `mongodb://localhost:27017`
   - Or use MongoDB Atlas and update `MONGODB_URI` in `server/.env`

5. **Run the application**

   Development (both frontend and backend):
   ```bash
   npm run dev
   ```

   Or run separately:
   ```bash
   # Terminal 1 - Backend
   npm run dev:server

   # Terminal 2 - Frontend
   npm run dev:client
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Project Structure

```
url-shortener/
├── client/                 # Next.js frontend
│   ├── pages/             # Next.js pages
│   │   ├── index.js       # Home page
│   │   ├── login.js       # Login page
│   │   ├── register.js    # Registration page
│   │   ├── dashboard.js   # User dashboard
│   │   └── analytics/     # Analytics pages
│   ├── lib/               # Utilities
│   │   ├── api.js         # API client
│   │   └── auth.js        # Auth helpers
│   └── styles/            # Global styles
├── server/                # Express backend
│   ├── models/            # MongoDB models
│   │   ├── User.js
│   │   ├── Url.js
│   │   └── Click.js
│   ├── routes/            # API routes
│   │   ├── auth.js
│   │   ├── urls.js
│   │   ├── analytics.js
│   │   └── redirect.js
│   ├── middleware/        # Express middleware
│   │   └── auth.js
│   ├── utils/             # Utility functions
│   │   ├── slugGenerator.js
│   │   └── clickTracker.js
│   └── index.js           # Server entry point
└── package.json           # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### URLs
- `POST /api/urls` - Create short URL (auth optional)
- `GET /api/urls/my-urls` - Get user's URLs (auth required)
- `GET /api/urls/:slug` - Get URL details
- `DELETE /api/urls/:slug` - Delete URL (auth required, owner only)

### Analytics
- `GET /api/analytics/:slug` - Get analytics for a URL
- `GET /api/analytics/user/all` - Get all user URLs with analytics (auth required)

### Redirect
- `GET /:slug` - Redirect to original URL (tracks click)

## Usage

### For Guests
1. Visit the homepage
2. Paste your long URL
3. Optionally add a custom alias
4. Get your short URL instantly
5. View limited analytics (last 24 hours)

### For Registered Users
1. Sign up or log in
2. Access your dashboard
3. Create and manage multiple short URLs
4. View full analytics with historical data
5. Delete URLs you no longer need

## Performance Considerations

- Database indexes on frequently queried fields (slug, userId, timestamp)
- Rate limiting on API endpoints (100 requests per 15 minutes)
- Async click tracking (doesn't block redirects)
- Efficient aggregation queries for analytics

## Security Features

- Input validation and sanitization
- Open redirect prevention
- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting to prevent abuse

## Future Enhancements

- QR code generation
- Link expiration (date/click limit) - partially implemented
- UTM parameter generator
- Developer API for programmatic shortening
- Link folders/organization
- Bulk URL import/export

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

