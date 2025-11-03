/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Leaflet requires explicit handling of CSS imports
  transpilePackages: ['leaflet', 'leaflet.heat'],
  // Webpack config for leaflet
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};

module.exports = nextConfig;

