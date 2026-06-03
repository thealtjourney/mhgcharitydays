/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['better-sqlite3'],
    // Bundle the seeded SQLite snapshot into the serverless functions so it can
    // be copied into /tmp at runtime (see src/lib/db.ts).
    outputFileTracingIncludes: {
      '/**': ['./seed/snapshot.db'],
    },
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
};

export default nextConfig;
