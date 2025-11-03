/**
 * Location data management utilities
 */

/**
 * Add a new location to the array with unique ID
 */
export function addLocation(locations, newLocation) {
  const locationWithId = {
    id: `loc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    userId: newLocation.userId || `user-${Date.now()}`,
    lat: newLocation.lat,
    lng: newLocation.lng,
    accuracy: newLocation.accuracy || null,
    timestamp: newLocation.timestamp || new Date().toISOString(),
    metadata: newLocation.metadata || {},
  };
  return [...locations, locationWithId];
}

/**
 * Remove a location by ID
 */
export function removeLocation(locations, locationId) {
  return locations.filter((loc) => loc.id !== locationId);
}

/**
 * Update location data
 */
export function updateLocation(locations, locationId, updates) {
  return locations.map((loc) =>
    loc.id === locationId ? { ...loc, ...updates } : loc
  );
}

/**
 * Validate location data
 */
export function validateLocation(location) {
  if (typeof location.lat !== 'number' || typeof location.lng !== 'number') {
    return { valid: false, error: 'Latitude and longitude must be numbers' };
  }
  if (location.lat < -90 || location.lat > 90) {
    return { valid: false, error: 'Latitude must be between -90 and 90' };
  }
  if (location.lng < -180 || location.lng > 180) {
    return { valid: false, error: 'Longitude must be between -180 and 180' };
  }
  return { valid: true };
}

/**
 * Calculate distance between two points (Haversine formula) in kilometers
 */
export function calculateDistance(lat1, lng1, lat2, lng2) {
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
 * Find nearby locations within a radius (in km)
 */
export function findNearbyLocations(locations, centerLat, centerLng, radiusKm) {
  return locations.filter((loc) => {
    const distance = calculateDistance(centerLat, centerLng, loc.lat, loc.lng);
    return distance <= radiusKm;
  });
}

/**
 * Calculate center point from array of locations
 */
export function calculateCenter(locations) {
  if (locations.length === 0) return null;

  const avgLat = locations.reduce((sum, loc) => sum + loc.lat, 0) / locations.length;
  const avgLng = locations.reduce((sum, loc) => sum + loc.lng, 0) / locations.length;

  return { lat: avgLat, lng: avgLng };
}

/**
 * Get bounding box for locations
 */
export function getBoundingBox(locations) {
  if (locations.length === 0) return null;

  const lats = locations.map((loc) => loc.lat);
  const lngs = locations.map((loc) => loc.lng);

  return {
    north: Math.max(...lats),
    south: Math.min(...lats),
    east: Math.max(...lngs),
    west: Math.min(...lngs),
  };
}

/**
 * Load locations from localStorage
 */
export function loadLocationsFromStorage(key = 'heatr-locations') {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error loading locations from storage:', error);
    return [];
  }
}

/**
 * Save locations to localStorage
 */
export function saveLocationsToStorage(locations, key = 'heatr-locations') {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(key, JSON.stringify(locations));
    return true;
  } catch (error) {
    console.error('Error saving locations to storage:', error);
    return false;
  }
}

/**
 * Parse location data from various formats
 */
export function parseLocationData(data) {
  // If it's already an array of locations
  if (Array.isArray(data)) {
    return data.map((loc) => ({
      lat: loc.lat || loc.latitude || loc[0],
      lng: loc.lng || loc.longitude || loc[1],
      userId: loc.userId || loc.id || `user-${Date.now()}`,
      timestamp: loc.timestamp || new Date().toISOString(),
      accuracy: loc.accuracy || null,
      metadata: loc.metadata || {},
    }));
  }

  // If it's an object with a locations array
  if (data.locations && Array.isArray(data.locations)) {
    return parseLocationData(data.locations);
  }

  return [];
}

