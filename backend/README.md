# Heatr Backend API

Backend server for storing user locations and tracking nearby users with Twitter/X connections.

## Features

- Save and retrieve user locations
- Find nearby users based on proximity
- Filter users by Twitter/X connections
- Real-time location tracking

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and set:

```env
PORT=3000
FRONTEND_URL=http://localhost:3000
CLERK_SECRET_KEY=your_clerk_secret_key_here
```

### 3. Start the Server

```bash
npm start
# or
node server.js
```

The server will start on `http://localhost:3000`

## API Endpoints

### Health Check
```
GET /health
```
Returns server status and active user count.

### Save User Location
```
POST /api/location
Body: {
  userId: string,
  username: string,
  twitterId: string (optional),
  lat: number,
  lng: number
}
```

### Get Nearby Users
```
GET /api/nearby-users?lat=40.7128&lng=-74.0060&radiusKm=10&userId=123&onlyConnections=false
```
Parameters:
- `lat`, `lng` - Center coordinates (required)
- `radiusKm` - Search radius in kilometers (default: 10)
- `userId` - Current user ID (optional)
- `onlyConnections` - If "true", only return Twitter connections (default: false)

### Get All Users
```
GET /api/users
```
Returns all active users.

### Update Twitter Connections
```
POST /api/twitter-connections
Body: {
  userId: string,
  connections: string[] (array of Twitter user IDs)
}
```

### Get Twitter Connections
```
GET /api/twitter-connections/:userId
```

## Running with Frontend

### Terminal 1 - Backend:
```bash
cd backend
npm start
```

### Terminal 2 - Frontend:
```bash
cd heatr
npm run dev
```

## Notes

- Currently uses in-memory storage (data is lost on server restart)
- For production, consider using a database (MongoDB, PostgreSQL, etc.)
- Twitter connections need to be fetched from Twitter API and synced
- The server automatically filters out the requesting user from nearby users results

## Future Enhancements

- Database integration for persistent storage
- Real-time WebSocket updates for live location tracking
- Twitter API integration to automatically fetch followers/following
- Rate limiting and authentication
- Location history tracking
