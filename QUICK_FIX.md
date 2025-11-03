# Quick Fix for 400 Blocked Error

## The Problem

You're getting a 400 error because:
1. **CORS Block**: Your browser cannot directly call Twitter's API (it's blocked by CORS policy)
2. **Missing Backend**: You need a backend server to handle token exchange securely
3. **Environment Variables**: Backend URL is not configured in frontend `.env`

## Quick Solution (5 minutes)

### Step 1: Configure Backend Environment

1. **Edit `backend/.env`** and add your Twitter credentials:

```bash
cd backend
nano .env
```

Add these lines (replace with your actual values):
```env
TWITTER_CLIENT_ID=your_actual_client_id_here
TWITTER_CLIENT_SECRET=your_actual_client_secret_here
TWITTER_REDIRECT_URI=http://localhost:5173
FRONTEND_URL=http://localhost:5173
PORT=3000
```

### Step 2: Start Backend Server

```bash
cd backend
node server.js
```

You should see:
```
==================================================
Twitter OAuth proxy server running on http://localhost:3000
Token exchange endpoint: http://localhost:3000/api/twitter/token
==================================================
```

### Step 3: Update Frontend Environment

1. **Edit `heatr/.env`** and uncomment the backend URL:

```bash
cd heatr
nano .env
```

Make sure it looks like this:
```env
VITE_TWITTER_CLIENT_ID=your_actual_client_id_here
VITE_TWITTER_REDIRECT_URI=http://localhost:5173
VITE_TWITTER_TOKEN_BACKEND_URL=http://localhost:3000/api/twitter/token
```

### Step 4: Restart Frontend

```bash
cd heatr
npm run dev
```

### Step 5: Test

1. Open `http://localhost:5173`
2. Click "Continue with X (Twitter)"
3. Authorize the app
4. You should be redirected back and logged in!

## Troubleshooting

### Backend won't start
- Check if port 3000 is already in use: `lsof -i :3000`
- Make sure `.env` file has all required variables
- Check `node server.js` output for error messages

### Still getting 400 error
- Verify backend is running: `curl http://localhost:3000/health`
- Check browser console for detailed error
- Verify `TWITTER_CLIENT_SECRET` is correct in backend `.env`
- Make sure `VITE_TWITTER_TOKEN_BACKEND_URL` is set correctly

### CORS errors
- Ensure backend `server.js` has CORS enabled (it does by default)
- Check that `FRONTEND_URL` in backend `.env` matches your frontend URL

## Why You Need a Backend

Twitter's OAuth requires `client_secret` which **MUST NEVER** be exposed in frontend code. The backend securely:
- Holds your `client_secret`
- Exchanges the authorization code for tokens
- Returns tokens to your frontend

This is a security best practice required by OAuth 2.0.

