/**
 * Backend API Server for Heatr
 * 
 * Handles:
 * - User location storage and retrieval
 * - Twitter/X connection fetching
 * - Nearby users proximity calculation
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Middleware - CORS configuration
const corsOptions = {
  origin: FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(express.json());

// In-memory storage (in production, use a database like MongoDB, PostgreSQL, etc.)
const userLocations = new Map(); // userId -> { lat, lng, timestamp, username, twitterId }
const userTwitterConnections = new Map(); // userId -> [twitterIds of followers/following]

/**
 * Calculate distance between two points (Haversine formula) in kilometers
 */
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Get Twitter connections for a user
 * Note: This requires Twitter API v2 access token from Clerk
 */
async function getTwitterConnections(userId, clerkAccessToken) {
  try {
    // In a real implementation, you would:
    // 1. Get user's Twitter access token from Clerk
    // 2. Call Twitter API v2 to get followers/following
    // 3. Cache the results
    
    // For now, we'll return an empty array and log what would happen
    // TODO: Implement Twitter API integration when Clerk provides Twitter tokens
    console.log(`Would fetch Twitter connections for user: ${userId}`);
    return [];
  } catch (error) {
    console.error('Error fetching Twitter connections:', error);
    return [];
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Heatr Backend API',
    timestamp: new Date().toISOString(),
    activeUsers: userLocations.size,
  });
});

// Save/Update user location (requires authentication)
app.post('/api/location', async (req, res) => {
  try {
    const { userId, username, twitterId, lat, lng } = req.body;

    if (!userId || !lat || !lng) {
      return res.status(400).json({
        error: 'Missing required fields: userId, lat, lng',
      });
    }

    // Validate coordinates
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        error: 'Invalid coordinates',
      });
    }

    // Store or update user location
    userLocations.set(userId, {
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      timestamp: new Date().toISOString(),
      username: username || 'Anonymous',
      twitterId: twitterId || null,
    });

    res.json({
      success: true,
      message: 'Location updated',
      location: userLocations.get(userId),
    });
  } catch (error) {
    console.error('Error saving location:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

// Get nearby users
app.get('/api/nearby-users', (req, res) => {
  try {
    const { lat, lng, radiusKm = 10, userId = null, onlyConnections = false } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        error: 'Missing required query parameters: lat, lng',
      });
    }

    const centerLat = parseFloat(lat);
    const centerLng = parseFloat(lng);
    const radius = parseFloat(radiusKm);

    // Get connections for the requesting user if specified
    let connections = [];
    if (userId && onlyConnections === 'true') {
      connections = userTwitterConnections.get(userId) || [];
    }

    // Find nearby users
    const nearbyUsers = [];
    userLocations.forEach((location, userId) => {
      // Skip the requesting user's own location
      if (req.query.userId && userId === req.query.userId) {
        return;
      }

      const distance = calculateDistance(centerLat, centerLng, location.lat, location.lng);

      if (distance <= radius) {
        // If onlyConnections is true, filter by Twitter connections
        if (onlyConnections === 'true') {
          // Check if user is in connections by userId or twitterId
          const isConnection =
            connections.includes(userId) ||
            (location.twitterId && connections.includes(location.twitterId));

          if (!isConnection) {
            return; // Skip this user
          }
        }

        nearbyUsers.push({
          userId,
          username: location.username,
          twitterId: location.twitterId,
          lat: location.lat,
          lng: location.lng,
          distance: Math.round(distance * 100) / 100, // Round to 2 decimals
          timestamp: location.timestamp,
        });
      }
    });

    // Sort by distance
    nearbyUsers.sort((a, b) => a.distance - b.distance);

    res.json({
      success: true,
      count: nearbyUsers.length,
      users: nearbyUsers,
    });
  } catch (error) {
    console.error('Error fetching nearby users:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

// Get all active users
app.get('/api/users', (req, res) => {
  try {
    const users = Array.from(userLocations.entries()).map(([userId, location]) => ({
      userId,
      username: location.username,
      twitterId: location.twitterId,
      lat: location.lat,
      lng: location.lng,
      timestamp: location.timestamp,
    }));

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

// Update Twitter connections for a user
app.post('/api/twitter-connections', async (req, res) => {
  try {
    const { userId, connections } = req.body;

    if (!userId || !Array.isArray(connections)) {
      return res.status(400).json({
        error: 'Missing required fields: userId, connections (array)',
      });
    }

    // Store connections
    userTwitterConnections.set(userId, connections);

    res.json({
      success: true,
      message: 'Twitter connections updated',
      connectionCount: connections.length,
    });
  } catch (error) {
    console.error('Error updating Twitter connections:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

// Get Twitter connections for a user
app.get('/api/twitter-connections/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const connections = userTwitterConnections.get(userId) || [];

    res.json({
      success: true,
      userId,
      connections,
      count: connections.length,
    });
  } catch (error) {
    console.error('Error fetching Twitter connections:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`Heatr Backend API running on http://localhost:${PORT}`);
  console.log(`Frontend URL: ${FRONTEND_URL}`);
  console.log('='.repeat(50));
  console.log('📡 API Endpoints:');
  console.log(`   GET  /health - Health check`);
  console.log(`   POST /api/location - Save user location`);
  console.log(`   GET  /api/nearby-users?lat=&lng=&radiusKm=&userId=&onlyConnections= - Get nearby users`);
  console.log(`   GET  /api/users - Get all active users`);
  console.log(`   POST /api/twitter-connections - Update Twitter connections`);
  console.log(`   GET  /api/twitter-connections/:userId - Get user's Twitter connections`);
  console.log('='.repeat(50));
});
