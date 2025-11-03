# 🔥 Heatr - Location Heat Map Visualization

A Next.js application for visualizing location-based heat maps with Clerk authentication.

## Features

- 🗺️ Interactive heat maps using Leaflet
- 📍 Real-time geolocation tracking
- 🔥 Sample heat map generation around your location
- 🔐 Clerk authentication (sign in/sign up)
- 💾 Local data persistence
- 📊 Location clustering and aggregation

## Setup

### Prerequisites

- Node.js 18+ and npm
- Clerk account ([sign up at clerk.com](https://clerk.com))

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd heatr
```

2. Install dependencies:
```bash
npm install
```

3. Set up Clerk:
   - Sign up for a free account at [clerk.com](https://clerk.com)
   - Create a new application
   - Copy your Clerk publishable key and secret key

4. Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key_here
CLERK_SECRET_KEY=your_secret_key_here

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3000
```

5. Configure Twitter/X Authentication in Clerk:
   - Go to your Clerk Dashboard → **User & Authentication** → **Social Connections**
   - Enable **Twitter/X** provider
   - You'll need Twitter OAuth credentials from [Twitter Developer Portal](https://developer.twitter.com/en/portal/projects-and-apps)
   - See [CLERK_TWITTER_SETUP.md](./CLERK_TWITTER_SETUP.md) for detailed instructions

6. Set up Backend Server (for showing nearby users):
   ```bash
   cd backend
   npm install
   # Create .env file (see backend/README.md)
   npm start
   ```

## Development

### Start Backend Server (Terminal 1):
```bash
cd backend
npm install
npm start
```

### Start Frontend (Terminal 2):
```bash
cd heatr
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The app will automatically:
- Show sign-in/sign-up buttons when not authenticated
- Show the heat map interface when authenticated
- Save your location to the backend
- Show other nearby users on the map
- Filter by Twitter connections (if enabled)

## Build

Build for production:

```bash
npm run build
```

Start production server:

```bash
npm start
```

## Project Structure

```
heatr/
├── app/                   # Next.js App Router
│   ├── layout.tsx         # Root layout with ClerkProvider
│   ├── page.tsx           # Main page component
│   └── globals.css        # Global styles
├── middleware.ts          # Clerk middleware
├── src/
│   ├── components/        # React components
│   │   ├── HeatMap.jsx    # Main heat map component
│   │   └── Login.jsx      # Clerk sign-in component
│   ├── hooks/             # Custom React hooks
│   │   └── useGeolocation.js
│   ├── utils/             # Utility functions
│   │   └── locationData.js
│   └── data/              # Sample data
│       └── sampleLocations.js
└── next.config.js         # Next.js configuration
```

## Usage

1. **Sign in with Clerk**: Click "Sign In" or "Sign Up" to authenticate
2. **Get Your Location**: Click "Get My Location & Generate Heat Map"
3. **View Heat Map**: See a heat map with sample locations around your position
4. **Regenerate**: Click "Regenerate Heat Map Around Me" for new patterns
5. **User Profile**: Click your profile button in the top right to manage your account

## Technologies

- Next.js 15 (App Router)
- React 19.1.1
- Clerk (authentication)
- Leaflet & React-Leaflet (mapping)
- Leaflet.Heat (heat map visualization)

## Authentication

This application uses [Clerk](https://clerk.com) for authentication. Clerk provides:
- Pre-built sign-in and sign-up components
- Secure user management
- Session management
- User profile management

No backend authentication server is required - Clerk handles everything securely.

## License

MIT
