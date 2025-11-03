# Twitter/X OAuth Setup Guide

This guide will help you set up Twitter/X OAuth 2.0 authentication for Heatr.

## Step 1: Create a Twitter Developer Account

1. Go to [Twitter Developer Portal](https://developer.twitter.com/en/portal/projects-and-apps)
2. Sign in with your Twitter/X account
3. Complete the developer application process if you haven't already

## Step 2: Create a New App

1. In the Developer Portal, click "Create App" or "Create Project"
2. Fill in the required information:
   - **App name**: Heatr (or your preferred name)
   - **App environment**: Development or Production
   - **Description**: Location-based heat map visualization app

## Step 3: Configure OAuth 2.0 Settings

1. Go to your app's **Settings** tab
2. Navigate to **User authentication settings**
3. Click **Set up** or **Edit**

### Configure the following:

- **App permissions**: Read-only (or Read and write if needed)
- **Type of App**: Web App, Automated App or Bot
- **App info**:
  - **Callback URI / Redirect URL**: `http://localhost:5173` (for development)
  - **Website URL**: Your production URL (e.g., `https://yourdomain.com`)
  - **Terms of Service URL**: (optional)
  - **Privacy Policy URL**: (optional)

4. Click **Save**

## Step 4: Get Your Credentials

1. Go to the **Keys and tokens** tab in your app
2. You'll need:
   - **Client ID** (also called Consumer Key)
   - **Client Secret** (also called Consumer Secret) - ⚠️ Keep this secret!

## Step 5: Configure Environment Variables

Create a `.env` file in the root of your project:

```env
# Twitter/X OAuth 2.0 Configuration
VITE_TWITTER_CLIENT_ID=your_client_id_here
VITE_TWITTER_REDIRECT_URI=http://localhost:5173

# Optional: Backend endpoint for token exchange (recommended for production)
# VITE_TWITTER_TOKEN_BACKEND_URL=http://localhost:3000/api/twitter/token
```

Replace `your_client_id_here` with your actual Client ID from Step 4.

## Step 6: Backend Setup (Production)

⚠️ **Important**: For production, you MUST set up a backend server to handle the OAuth token exchange securely. The client secret should NEVER be exposed to client-side code.

### Option 1: Use Backend Endpoint (Recommended)

1. Set up a backend server (Node.js, Express, etc.)
2. Create an endpoint: `POST /api/twitter/token`
3. Update `.env`:
   ```env
   VITE_TWITTER_TOKEN_BACKEND_URL=http://your-backend-url/api/twitter/token
   ```

The backend endpoint should:
- Accept: `{ code, code_verifier, redirect_uri }`
- Exchange code for token using Twitter API with client_secret
- Return: `{ access_token, refresh_token, expires_in, token_type, scope }`

### Option 2: Without Backend (Development Only)

The app will attempt direct token exchange, but Twitter requires `client_secret` which should not be in client code. This may not work.

## Step 7: Test the Setup

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `http://localhost:5173`
3. Click "Continue with X (Twitter)"
4. You should be redirected to Twitter for authorization
5. After authorizing, you should be redirected back and logged in

## Troubleshooting

### "Invalid Client" Error
- Verify your Client ID is correct
- Ensure the redirect URI matches exactly what's configured in Twitter Developer Portal

### "Redirect URI Mismatch"
- Check that `VITE_TWITTER_REDIRECT_URI` matches exactly (including trailing slashes)
- Update the Callback URI in Twitter Developer Portal if needed

### Token Exchange Fails
- If using direct exchange, you may need a backend endpoint
- Check browser console for detailed error messages
- Verify all environment variables are set correctly

### CORS Issues
- If using a backend, ensure CORS is properly configured
- Twitter API endpoints require proper authentication headers

## Production Deployment

Before deploying to production:

1. Update redirect URI in Twitter Developer Portal to your production URL
2. Set up a backend server for secure token exchange
3. Update environment variables:
   - `VITE_TWITTER_REDIRECT_URI` to production URL
   - `VITE_TWITTER_TOKEN_BACKEND_URL` to production backend URL
4. Never expose `client_secret` in client-side code

## Additional Resources

- [Twitter OAuth 2.0 Documentation](https://developer.twitter.com/en/docs/authentication/oauth-2-0)
- [Twitter API v2 Documentation](https://developer.twitter.com/en/docs/twitter-api)
- [OAuth 2.0 PKCE Flow](https://oauth.net/2/pkce/)

