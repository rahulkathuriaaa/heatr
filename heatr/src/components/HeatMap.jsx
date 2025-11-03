'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, useMap, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
// Import leaflet.heat - extends L with heatLayer method
// This is a side-effect import that adds L.heatLayer
import 'leaflet.heat';

// Fix for default marker icons in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Only set up icon when running in browser (client-side)
if (typeof window !== 'undefined') {
  let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });
  L.Marker.prototype.options.icon = DefaultIcon;

  // Custom icon for other users (blue marker)
  window.UserIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [30, 41],
    iconAnchor: [15, 41],
    className: 'user-marker-icon',
  });
}

// HeatLayer component that renders the heat map
function HeatLayer({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;

    // Convert user locations to heat map format [lat, lng, intensity]
    // Intensity represents the number of users at that location
    const heatData = points.map((point) => [
      point.lat,
      point.lng,
      point.intensity || 1, // Default intensity of 1
    ]);

    // Create heat layer
    const heatLayer = L.heatLayer(heatData, {
      radius: 25, // Size of each heat point
      blur: 15, // Blur factor
      maxZoom: 17,
      max: 1.0,
      gradient: {
        0.4: 'blue',
        0.6: 'cyan',
        0.7: 'lime',
        0.8: 'yellow',
        1.0: 'red',
      },
    }).addTo(map);

    // Cleanup
    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, points]);

  return null;
}

// Component to render user markers
function UserMarkers({ users, currentUserId }) {
  if (!users || users.length === 0) return null;

  return (
    <>
      {users.map((user) => (
        <Marker
          key={user.userId}
          position={[user.lat, user.lng]}
          icon={
            typeof window !== 'undefined' && window.UserIcon
              ? window.UserIcon
              : undefined
          }
        >
          <Popup>
            <div style={{ minWidth: '150px' }}>
              <strong>{user.username}</strong>
              {user.twitterId && (
                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                  @{user.twitterId}
                </div>
              )}
              <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                {user.distance !== undefined ? `${user.distance.toFixed(2)} km away` : 'Nearby'}
              </div>
              <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
                {new Date(user.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </>
  );
}

function HeatMap({
  userLocations = [],
  otherUsers = [],
  center = [40.7128, -74.0060],
  zoom = 13,
  showHeatMap = true,
  showOtherUsers = true,
}) {
  // Aggregate user locations - group nearby points and count intensity
  const aggregatedPoints = showHeatMap ? aggregateLocations(userLocations) : [];

  // Combine user locations and other users for markers
  const allUsers = showOtherUsers ? otherUsers : [];

  return (
    <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {showHeatMap && <HeatLayer points={aggregatedPoints} />}
        {showOtherUsers && <UserMarkers users={allUsers} />}
      </MapContainer>
      <div
        style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          background: 'white',
          padding: '10px',
          borderRadius: '5px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
          zIndex: 1000,
        }}
      >
        <h3 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>User Heat Map</h3>
        <p style={{ margin: '0', fontSize: '12px', color: '#666' }}>
          {userLocations.length} location{userLocations.length !== 1 ? 's' : ''}
          {allUsers.length > 0 && (
            <>
              <br />
              {allUsers.length} other user{allUsers.length !== 1 ? 's' : ''} nearby
            </>
          )}
        </p>
      </div>
    </div>
  );
}

// Helper function to aggregate nearby locations
function aggregateLocations(locations, threshold = 0.001) {
  if (locations.length === 0) return [];

  const aggregated = [];
  const used = new Set();

  locations.forEach((loc, idx) => {
    if (used.has(idx)) return;

    const group = [loc];
    used.add(idx);

    // Find nearby locations
    locations.forEach((otherLoc, otherIdx) => {
      if (idx === otherIdx || used.has(otherIdx)) return;

      const distance = Math.sqrt(
        Math.pow(loc.lat - otherLoc.lat, 2) + Math.pow(loc.lng - otherLoc.lng, 2)
      );

      if (distance < threshold) {
        group.push(otherLoc);
        used.add(otherIdx);
      }
    });

    // Calculate average position and intensity (number of users at this location)
    const avgLat = group.reduce((sum, l) => sum + l.lat, 0) / group.length;
    const avgLng = group.reduce((sum, l) => sum + l.lng, 0) / group.length;
    const intensity = group.length / 10; // Normalize intensity

    aggregated.push({
      lat: avgLat,
      lng: avgLng,
      intensity: Math.min(intensity, 1.0), // Cap at 1.0
      count: group.length,
    });
  });

  return aggregated;
}

export default HeatMap;
