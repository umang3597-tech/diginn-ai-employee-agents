/** @type {import('next').NextConfig} */
const nextConfig = {
    optimizeFonts: false, // Disable font optimization to fix socket hang up
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'placehold.co',
            },
            {
                protocol: 'https',
                hostname: 'images.unsplash.com',
            },
            {
                protocol: 'https',
                hostname: 'cdn-icons-png.flaticon.com',
            },
            {
                protocol: 'https',
                hostname: 'i.pravatar.cc',
            },
            {
                protocol: 'https',
                hostname: 'via.placeholder.com',
            },
            {
                protocol: 'https',
                hostname: 'media-cdn.tripadvisor.com',
            }
        ],
    },
};

export default nextConfig;
