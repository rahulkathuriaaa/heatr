# Setting Up Twitter/X Authentication with Clerk

This guide will help you configure Twitter/X (formerly Twitter) as your authentication provider in Clerk.

## Step 1: Configure Twitter/X in Clerk Dashboard

1. **Go to your Clerk Dashboard**
   - Visit [https://dashboard.clerk.com](https://dashboard.clerk.com)
   - Select your application

2. **Navigate to Social Connections**
   - In the sidebar, go to **"User & Authentication"** → **"Social Connections"**
   - Or go directly to: https://dashboard.clerk.com/[your-app]/user-authentication/social-connections

3. **Enable Twitter/X**
   - Find **"Twitter/X"** in the list of social providers
   - Toggle it **ON** to enable it

4. **Get Twitter/X OAuth Credentials**
   - If you haven't already, create a Twitter Developer account:
     - Go to [https://developer.twitter.com/en/portal/projects-and-apps](https://developer.twitter.com/en/portal/projects-and-apps)
     - Sign in with your Twitter/X account
     - Create a new project and app if you haven't already

5. **Configure Twitter/X in Clerk**
   - Click on **"Twitter/X"** in your Clerk dashboard
   - You'll need to provide:
     - **Client ID** (from Twitter Developer Portal)
     - **Client Secret** (from Twitter Developer Portal)
   - **Callback URL**: Clerk will provide you with a callback URL that looks like:
     ```
     https://[your-clerk-domain].clerk.accounts.dev/v1/oauth_callback
     ```
   - Copy this callback URL - you'll need it for Twitter

## Step 2: Configure Twitter Developer Portal

1. **Go to Twitter Developer Portal**
   - Visit [https://developer.twitter.com/en/portal/projects-and-apps](https://developer.twitter.com/en/portal/projects-and-apps)
   - Select your app

2. **Set up OAuth 2.0**
   - Go to **"Settings"** → **"User authentication settings"**
   - Click **"Set up"** or **"Edit"**

3. **Configure OAuth 2.0 Settings**
   - **App permissions**: Read-only (or Read and write if needed)
   - **Type of App**: Web App
   - **Callback URI / Redirect URL**: Paste the callback URL from Clerk (Step 1, #5)
     - Example: `https://your-app.clerk.accounts.dev/v1/oauth_callback`
   - **Website URL**: Your website URL (e.g., `http://localhost:3000` for development)
   - **Terms of Service URL**: (optional)
   - **Privacy Policy URL**: (optional)

4. **Save Settings**

5. **Get Your Credentials**
   - Go to **"Keys and tokens"** tab
   - You'll need:
     - **Client ID** (OAuth 2.0 Client ID)
     - **Client Secret** (OAuth 2.0 Client Secret)
   - Copy these values

## Step 3: Complete Clerk Configuration

1. **Return to Clerk Dashboard**
   - Go back to the Twitter/X social connection settings in Clerk
   - Paste your **Client ID** and **Client Secret** from Twitter
   - Click **"Save"**

2. **Disable Other Providers (Optional)**
   - If you only want Twitter/X authentication, disable other providers:
     - Go to Social Connections
     - Toggle OFF any providers you don't want (e.g., Google, GitHub, etc.)

## Step 4: Test Your Setup

1. **Start your development server**
   ```bash
   npm run dev
   ```

2. **Test the sign-in flow**
   - Go to `http://localhost:3000`
   - Click "Sign in with X"
   - You should be redirected to Twitter/X for authorization
   - After authorizing, you should be redirected back and logged in

## Troubleshooting

### "OAuth Error" or "Invalid Client"
- Verify your Client ID and Client Secret are correct in Clerk
- Make sure there are no extra spaces or quotes
- Ensure the callback URL in Twitter matches exactly what Clerk provides

### "Redirect URI Mismatch"
- The callback URL in Twitter Developer Portal must match exactly what Clerk provides
- Check for trailing slashes or protocol differences (http vs https)

### Twitter/X Not Showing as Option
- Make sure Twitter/X is enabled in Clerk dashboard
- Refresh your browser
- Check that you've saved the configuration in Clerk

### Still Seeing Google or Other Providers
- Make sure Twitter/X is enabled and configured
- Disable other providers if you only want Twitter/X
- Clear your browser cache

## Important Notes

- Clerk handles all OAuth flows securely - you don't need a separate backend
- The callback URL in Twitter must exactly match what Clerk provides
- For production, update the Website URL in Twitter Developer Portal to your production domain
- Twitter/X OAuth requires your app to have proper callback URLs configured

