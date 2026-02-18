import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost', port: '1010', pathname: '/**' },
      { protocol: 'http', hostname: '127.0.0.1', port: '1010', pathname: '/**' },
    ],
    dangerouslyAllowLocalIP: process.env.NODE_ENV === 'development',
    qualities: [75, 90],
  },
  experimental: {
    optimizePackageImports: ['react-icons'],
  },
};

export default nextConfig;
