/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/auth/:path*', 
        destination: 'https://veteritech.onrender.com/auth/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
