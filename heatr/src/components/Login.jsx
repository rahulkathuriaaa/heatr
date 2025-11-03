'use client';

import { SignInButton, SignUpButton } from '@clerk/nextjs';
import './Login.css';

export default function Login() {
  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🔥 Heatr</h1>
          <p>Location-based heat map visualization</p>
        </div>

        <div className="login-content">
          <p className="login-description">
            Sign in with Twitter/X to save your location data and access personalized heat maps.
          </p>

          <div style={{ display: 'flex', gap: '12px', flexDirection: 'column' }}>
            <SignInButton 
              mode="modal"
              forceRedirectUrl="/"
            >
              <button 
                type="button"
                className="btn-instagram" 
                style={{ width: '100%', background: '#000000' }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <span className="btn-content">
                  <svg
                    className="instagram-icon"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    width="20"
                    height="20"
                    style={{ marginRight: '8px' }}
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                  Sign in with X
                </span>
              </button>
            </SignInButton>

            <SignUpButton 
              mode="modal"
              forceRedirectUrl="/"
            >
              <button 
                type="button"
                className="btn-instagram" 
                style={{ width: '100%', background: '#000000' }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <span className="btn-content">
                  <svg
                    className="instagram-icon"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    width="20"
                    height="20"
                    style={{ marginRight: '8px' }}
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                  Sign up with X
                </span>
              </button>
            </SignUpButton>
          </div>

          <div className="login-info">
            <p className="info-text">
              By signing in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
