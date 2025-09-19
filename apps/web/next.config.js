/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@djbuddy/shared'],
  eslint: {
    ignoreDuringBuilds: true,
  },
  env: {
    MCP_SERVER_URL: process.env.MCP_SERVER_URL || 'http://localhost:3001',
  },
  experimental: {
    optimizePackageImports: ['@djbuddy/shared'],
  },
  turbopack: {
    rules: {
      '*.ts': {
        loaders: ['ts-loader'],
        as: '*.js',
      },
    },
  },
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
        ],
      },
    ];
  },
  webpack: (config, { isServer }) => {
    // Handle WebAudio API for client-side only
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }

    return config;
  },
};

module.exports = nextConfig;