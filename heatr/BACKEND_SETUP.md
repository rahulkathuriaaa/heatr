# Backend Setup for Twitter OAuth

## Problem

Twitter OAuth 2.0 requires a `client_secret` to exchange the authorization code for an access token. This secret **MUST NEVER** be exposed in client-side code. You need a backend server to handle the token exchange securely.

## Quick Setup

### Option 1: Use the Example Backend (Recommended for Development)

1. **Install backend dependencies** (in a new directory or the backend folder):

```bash
mkdir backend
cd backend
npm init -y
npm install express cors dotenv
```

Or copy the `package-backend.json`:

```bash
cp package-backend.json backend/package.json
cd backend
npm install
```

2. **Create backend `.env` file**:

```env
TWITTER_CLIENT_ID=your_client_id_here
TWITTER_CLIENT_SECRET=your_client_secret_here
TWITTER_REDIRECT_URI=http://localhost:5173
PORT=3000
```

3. **Copy the backend example**:

```bash
cp backend-example.js backend/server.js
```

4. **Start the backend server**:

```bash
cd backend
node server.js
```

5. **Update your frontend `.env`**:

```env
VITE_TWITTER_CLIENT_ID=your_client_id_here
VITE_TWITTER_REDIRECT_URI=http://localhost:5173
VITE_TWITTER_TOKEN_BACKEND_URL=http://localhost:3000/api/twitter/token
```

6. **Start your frontend** (in another terminal):

```bash
npm run dev
```

### Option 2: Use a Cloud Service

You can deploy the backend to services like:
- **Vercel** (Node.js functions)
- **Netlify** (Serverless functions)
- **Railway**
- **Render**
- **Heroku**

Just deploy the `backend-example.js` and configure your environment variables.

### Option 3: Use a Proxy Service

For development, you could use services like:
- **ngrok** - to expose a local backend
- **Cloudflare Tunnel** - similar to ngrok

## Backend Endpoint Requirements

Your backend must provide a POST endpoint that:

1. **Accepts JSON body**:
   ```json
   {
     "code": "authorization_code_from_twitter",
     "code_verifier": "pkce_code_verifier",
     "redirect_uri": "http://localhost:5173"
   }
   ```

2. **Exchanges code for token** using Twitter API:
   - Endpoint: `https://api.twitter.com/2/oauth2/token`
   - Method: POST
   - Headers: 
     - `Content-Type: application/x-www-form-urlencoded`
     - `Authorization: Basic base64(client_id:client_secret)`
   - Body:
     ```
     code=<code>
     grant_type=authorization_code
     client_id=<client_id>
     redirect_uri=<redirect_uri>
     code_verifier=<code_verifier>
     ```

3. **Returns JSON response**:
   ```json
   {
     "access_token": "...",
     "refresh_token": "...",
     "expires_in": 7200,
     "token_type": "bearer",
     "scope": "..."
   }
   ```

## Testing

1. Make sure backend is running: `curl http://localhost:3000/health`
2. Check frontend console for any CORS or connection errors
3. Try logging in with Twitter/X

## Troubleshooting

### Backend not connecting
- Check backend is running on correct port
- Verify `VITE_TWITTER_TOKEN_BACKEND_URL` matches backend URL
- Check CORS settings in backend

### CORS errors
- Make sure backend has CORS enabled (see `backend-example.js`)
- Add your frontend origin to CORS whitelist if needed

### Token exchange fails
- Verify `TWITTER_CLIENT_SECRET` is correct in backend `.env`
- Check that redirect URI matches exactly
- Verify code hasn't expired (try logging in again)

## Security Notes

⚠️ **Important**:
- Never commit `.env` files with secrets
- Never expose `client_secret` in client-side code
- Use HTTPS in production
- Validate and sanitize all inputs in backend

