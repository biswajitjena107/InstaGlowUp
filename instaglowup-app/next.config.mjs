/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        // This hostname comes directly from your error message
        hostname: 'instaglowup-portfolio-biswajit.s3.ap-southeast-2.amazonaws.com', 
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com', // Keep this if you still have old Cloudinary images
        pathname: '/**',
      }
    ],
  },
};

export default nextConfig;