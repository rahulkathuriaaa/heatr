/**
 * API service for backend communication
 * Client-side only - must be used in 'use client' components
 */

const API_BASE_URL = 
  typeof window !== 'undefined' 
    ? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000')
    : 'http://localhost:3000';

/**
 * Save/Update user location
 */
export async function saveUserLocation(userId, username, twitterId, lat, lng) {
  // Only run in browser
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    throw new Error('API calls must be made from the client-side');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/location`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        username,
        twitterId,
        lat,
        lng,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error saving location:', error);
    throw error;
  }
}

/**
 * Get nearby users
 */
export async function getNearbyUsers(lat, lng, radiusKm = 10, userId = null, onlyConnections = false) {
  // Only run in browser
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    throw new Error('API calls must be made from the client-side');
  }

  try {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
      radiusKm: radiusKm.toString(),
    });

    if (userId) {
      params.append('userId', userId);
    }
    if (onlyConnections) {
      params.append('onlyConnections', 'true');
    }

    const response = await fetch(`${API_BASE_URL}/api/nearby-users?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching nearby users:', error);
    throw error;
  }
}

/**
 * Get all active users
 */
export async function getAllUsers() {
  // Only run in browser
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    throw new Error('API calls must be made from the client-side');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/users`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
}

/**
 * Update Twitter connections for a user
 */
export async function updateTwitterConnections(userId, connections) {
  // Only run in browser
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    throw new Error('API calls must be made from the client-side');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/twitter-connections`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        connections,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating Twitter connections:', error);
    throw error;
  }
}

/**
 * Get Twitter connections for a user
 */
export async function getTwitterConnections(userId) {
  // Only run in browser
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    throw new Error('API calls must be made from the client-side');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/twitter-connections/${userId}`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching Twitter connections:', error);
    throw error;
  }
}

