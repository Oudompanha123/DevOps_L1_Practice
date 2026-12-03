/** @type {import('next').NextConfig} */

// "http://host:port/api/" (the trailing slash is required, see .env.example)
const apiUrl = process.env.API_URL;

const nextConfig = {
    output: "standalone",
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'firebasestorage.googleapis.com',
            },
            {
                protocol: 'http',
                hostname: '34.124.203.109',
            },
            {
                protocol: 'https',
                hostname: '**',
            },
            {
                protocol: 'http',
                hostname: '**',
            }
        ],
    },
    // Client-side requests (shared/api/http.ts) go to /backend/... and are proxied to the API by
    // the Next.js server, so browsers never need the API's own address. Rewrites are resolved at
    // build time: API_URL must be set when building (the Dockerfile passes it as a build ARG).
    async rewrites() {
        if (!apiUrl) return [];
        return [{ source: "/backend/:path*", destination: `${apiUrl}:path*` }];
    },
};

export default nextConfig;
