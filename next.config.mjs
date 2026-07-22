/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [],
  },
  eslint: {
    // Linting runs in CI; do not block production builds on lint errors.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
