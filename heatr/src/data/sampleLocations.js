// Sample user location data
// In a real app, this would come from your backend/API

/**
 * Generate realistic sample locations clustered around a center point
 * Creates multiple clusters with varying densities to simulate real-world heat maps
 * @param {number} centerLat - Center latitude
 * @param {number} centerLng - Center longitude
 * @param {number} totalUsers - Total number of locations to generate
 * @param {number} clusterCount - Number of clusters (default: 5)
 * @param {number} radiusKm - Radius in kilometers to spread locations (default: 2)
 */
export function generateSampleLocationsAroundCenter(
  centerLat,
  centerLng,
  totalUsers = 100,
  clusterCount = 5,
  radiusKm = 2
) {
  const locations = [];
  
  // Convert radius from km to degrees (approximate)
  // 1 degree latitude ≈ 111 km
  // 1 degree longitude ≈ 111 km * cos(latitude)
  const latRadius = radiusKm / 111;
  const lngRadius = radiusKm / (111 * Math.cos((centerLat * Math.PI) / 180));

  // Generate clusters with varying densities
  // Higher density clusters represent hotspots (like cafes, parks, etc.)
  const clusterDensities = [25, 20, 18, 15, 12]; // Densities for each cluster
  const remainingUsers = totalUsers - clusterDensities.slice(0, clusterCount).reduce((a, b) => a + b, 0);

  // Create clusters around the center
  for (let i = 0; i < clusterCount; i++) {
    const density = clusterDensities[i] || 10;
    
    // Generate cluster center at a random position within radius
    // Bias clusters toward center but allow some spread
    const clusterDistance = Math.random() * radiusKm * 0.7; // Most clusters within 70% of radius
    const clusterAngle = (Math.PI * 2 * i) / clusterCount + (Math.random() - 0.5) * 0.5; // Distribute around circle
    
    const clusterLat = centerLat + (clusterDistance / 111) * Math.cos(clusterAngle);
    const clusterLng = centerLng + (clusterDistance / (111 * Math.cos((centerLat * Math.PI) / 180))) * Math.sin(clusterAngle);
    
    // Cluster spread - tighter clusters (like buildings)
    const clusterSpread = 0.003; // About 300 meters
    
    for (let j = 0; j < density; j++) {
      // Use normal distribution for more realistic clustering
      const latOffset = (Math.random() + Math.random() - 1) * clusterSpread;
      const lngOffset = (Math.random() + Math.random() - 1) * clusterSpread;
      
      locations.push({
        id: `sample-${Date.now()}-${locations.length}`,
        lat: clusterLat + latOffset,
        lng: clusterLng + lngOffset,
        userId: `user-${locations.length + 1}`,
        timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        metadata: {
          source: 'sample',
          cluster: i + 1,
        },
      });
    }
  }

  // Add scattered individual locations across the area
  for (let i = 0; i < remainingUsers && i < totalUsers * 0.2; i++) {
    // Random position within radius
    const distance = Math.random() * radiusKm;
    const angle = Math.random() * Math.PI * 2;
    
    const latOffset = (distance / 111) * Math.cos(angle);
    const lngOffset = (distance / (111 * Math.cos((centerLat * Math.PI) / 180))) * Math.sin(angle);
    
    locations.push({
      id: `sample-${Date.now()}-${locations.length}`,
      lat: centerLat + latOffset,
      lng: centerLng + lngOffset,
      userId: `user-${locations.length + 1}`,
      timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
      metadata: {
        source: 'sample',
        cluster: 'scattered',
      },
    });
  }

  return locations;
}

// Generate sample locations around New York City area (for default data)
function generateSampleLocations(baseLat, baseLng, count) {
  return generateSampleLocationsAroundCenter(baseLat, baseLng, count, 5, 2);
}

// Default sample data centered around NYC
export const sampleUserLocations = generateSampleLocations(40.7128, -74.0060, 100);

// Export function to generate custom locations (backward compatibility)
export function generateCustomLocations(centerLat, centerLng, totalUsers, clusterCount = 5) {
  return generateSampleLocationsAroundCenter(centerLat, centerLng, totalUsers, clusterCount);
}

