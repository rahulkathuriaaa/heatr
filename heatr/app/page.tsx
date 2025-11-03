'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useUser } from '@clerk/nextjs';
import { SignedIn, SignedOut } from '@clerk/nextjs';
import Login from '../src/components/Login';

// Dynamically import HeatMap with SSR disabled (it uses Leaflet which needs browser APIs)
const HeatMap = dynamic(() => import('../src/components/HeatMap'), {
  ssr: false,
  loading: () => (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="loading-spinner"></div>
    </div>
  ),
});
import { sampleUserLocations, generateSampleLocationsAroundCenter } from '../src/data/sampleLocations';
import { useGeolocation } from '../src/hooks/useGeolocation';
import {
  addLocation,
  calculateCenter,
  loadLocationsFromStorage,
  saveLocationsToStorage,
  validateLocation,
} from '../src/utils/locationData';
import {
  saveUserLocation,
  getNearbyUsers,
  updateTwitterConnections,
  getTwitterConnections,
} from '../src/services/api';

export default function HomePage() {
  const { user, isLoaded } = useUser();
  const [userLocations, setUserLocations] = useState([]);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [onlyConnections, setOnlyConnections] = useState(false);
  const [showOtherUsers, setShowOtherUsers] = useState(true);
  const [showHeatMap, setShowHeatMap] = useState(true);
  const { location: currentLocation, error: geoError, loading: geoLoading, getLocation } = useGeolocation();

  // Load saved locations on mount
  useEffect(() => {
    const savedLocations = loadLocationsFromStorage();
    if (savedLocations.length > 0) {
      setUserLocations(savedLocations);
    } else {
      // Use sample data if no saved locations
      setUserLocations(sampleUserLocations);
    }
  }, []);

  // Save locations to localStorage whenever they change
  useEffect(() => {
    if (userLocations.length > 0) {
      saveLocationsToStorage(userLocations);
    }
  }, [userLocations]);

  // Save user location to backend when location or user changes
  useEffect(() => {
    if (currentLocation && user?.id) {
      const validation = validateLocation(currentLocation);
      if (validation.valid) {
        // Save location to backend
        const saveLocation = async () => {
          try {
            const twitterId = user.username || user.id;
            await saveUserLocation(
              user.id,
              user.firstName || user.username || 'Anonymous',
              twitterId,
              currentLocation.lat,
              currentLocation.lng
            );
            console.log('Location saved to backend');
          } catch (error) {
            console.error('Failed to save location:', error);
          }
        };

        saveLocation();
      }
    }
  }, [currentLocation, user]);

  // Fetch nearby users periodically
  useEffect(() => {
    if (!currentLocation || !user?.id) return;

    const fetchNearbyUsers = async () => {
      try {
        const response = await getNearbyUsers(
          currentLocation.lat,
          currentLocation.lng,
          50, // 50km radius
          user.id,
          onlyConnections
        );
        setNearbyUsers(response.users || []);
      } catch (error) {
        console.error('Failed to fetch nearby users:', error);
        setNearbyUsers([]);
      }
    };

    fetchNearbyUsers();
    // Refresh every 30 seconds
    const interval = setInterval(fetchNearbyUsers, 30000);
    return () => clearInterval(interval);
  }, [currentLocation, user, onlyConnections]);

  // Generate sample heat map around current location when geolocation updates
  useEffect(() => {
    if (currentLocation) {
      const validation = validateLocation(currentLocation);
      if (validation.valid) {
        // Generate sample locations clustered around the user's location
        const sampleLocations = generateSampleLocationsAroundCenter(
          currentLocation.lat,
          currentLocation.lng,
          120, // Total number of sample locations
          6,   // Number of clusters
          1.5  // Radius in kilometers
        )
        
        // Add the user's actual location as well
        const userLocation = {
          lat: currentLocation.lat,
          lng: currentLocation.lng,
          userId: user?.id || 'current-user',
          timestamp: new Date().toISOString(),
          accuracy: currentLocation.accuracy,
          metadata: {
            source: 'geolocation',
            isUserLocation: true,
          },
        }
        
        // Combine user location with sample locations
        setUserLocations([userLocation, ...sampleLocations]);
      }
    }
  }, [currentLocation, user]);

  const handleGetCurrentLocation = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    getLocation();
  }
  
  const handleGenerateHeatMapAroundLocation = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    
    if (currentLocation) {
      // Generate new sample locations around current location
      const sampleLocations = generateSampleLocationsAroundCenter(
        currentLocation.lat,
        currentLocation.lng,
        120,
        6,
        1.5
      )
      
      const userLocation = {
        lat: currentLocation.lat,
        lng: currentLocation.lng,
        userId: user?.id || 'current-user',
        timestamp: new Date().toISOString(),
        accuracy: currentLocation.accuracy,
        metadata: {
          source: 'geolocation',
          isUserLocation: true,
        },
      }
      
      setUserLocations([userLocation, ...sampleLocations]);
    } else {
      // If no location yet, get it first
      getLocation();
    }
  }

  const handleLoadSampleData = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    setUserLocations(sampleUserLocations);
  }

  const handleClearLocations = async (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    
    if (typeof window !== 'undefined' && window.confirm('Are you sure you want to clear all location data?')) {
      setUserLocations([]);
      localStorage.removeItem('heatr-locations');
    }
  }

  // Calculate center from user locations (or use default)
  const mapCenter = () => {
    const center = calculateCenter(userLocations);
    if (center) {
      return [center.lat, center.lng];
    }
    // Default to NYC if no locations
    return [40.7128, -74.0060];
  }

  // Calculate appropriate zoom level based on location spread
  const getZoom = () => {
    if (userLocations.length === 0) return 13;
    if (userLocations.length === 1) return 15;
    // For heat maps with multiple clusters, use a zoom level that shows ~1.5km radius
    // This works well with the 1.5km radius we use for sample generation
    if (userLocations.length > 50) return 14;
    return 13;
  }

  // Show loading state
  if (!isLoaded) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <SignedOut>
        <Login />
      </SignedOut>
      
      <SignedIn>
        <div className="app">
          <HeatMap 
            userLocations={userLocations}
            otherUsers={nearbyUsers}
            center={mapCenter()}
            zoom={getZoom()}
            showHeatMap={showHeatMap}
            showOtherUsers={showOtherUsers}
          />
          
          {/* Control Panel */}
          <div className="control-panel">
            <h3>Location Controls</h3>
            
            <div className="control-section">
              <button 
                type="button"
                className="btn btn-primary"
                onClick={handleGetCurrentLocation}
                disabled={geoLoading}
              >
                {geoLoading ? 'Getting Location...' : '📍 Get My Location & Generate Heat Map'}
              </button>
              
              {currentLocation && (
                <button 
                  type="button"
                  className="btn btn-primary"
                  onClick={handleGenerateHeatMapAroundLocation}
                  style={{ marginTop: '8px', width: '100%' }}
                >
                  🔥 Regenerate Heat Map Around Me
                </button>
              )}
              
              {geoError && (
                <div className="error-message">
                  ⚠️ {geoError}
                </div>
              )}
              
              {currentLocation && (
                <div className="success-message">
                  ✓ Location: {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
                  <br />
                  <small>Heat map generated around your location!</small>
                </div>
              )}
            </div>

            <div className="control-section">
              <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontSize: '14px' }}>
                <input
                  type="checkbox"
                  checked={showOtherUsers}
                  onChange={(e) => setShowOtherUsers(e.target.checked)}
                  style={{ marginRight: '8px' }}
                />
                Show other users ({nearbyUsers.length})
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontSize: '14px' }}>
                <input
                  type="checkbox"
                  checked={onlyConnections}
                  onChange={(e) => setOnlyConnections(e.target.checked)}
                  disabled={!showOtherUsers}
                  style={{ marginRight: '8px' }}
                />
                Only Twitter connections
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', fontSize: '14px' }}>
                <input
                  type="checkbox"
                  checked={showHeatMap}
                  onChange={(e) => setShowHeatMap(e.target.checked)}
                  style={{ marginRight: '8px' }}
                />
                Show heat map
              </label>
            </div>

            <div className="control-section">
              <button 
                type="button"
                className="btn btn-secondary"
                onClick={handleLoadSampleData}
              >
                📊 Load Sample Data
              </button>
              
              <button 
                type="button"
                className="btn btn-danger"
                onClick={handleClearLocations}
              >
                🗑️ Clear All
              </button>
            </div>

            <div className="info-section">
              <p><strong>Total Locations:</strong> {userLocations.length}</p>
              {nearbyUsers.length > 0 && (
                <p><strong>Nearby Users:</strong> {nearbyUsers.length}</p>
              )}
              {user && (
                <p className="user-info-text">
                  <small>Logged in as {user.primaryEmailAddress?.emailAddress || user.username || user.firstName}</small>
                </p>
              )}
              {userLocations.length > 0 && (
                <p className="location-info">
                  Center: {mapCenter()[0].toFixed(4)}, {mapCenter()[1].toFixed(4)}
                </p>
              )}
            </div>
          </div>
        </div>
      </SignedIn>
    </>
  );
}

