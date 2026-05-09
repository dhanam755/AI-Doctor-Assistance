/** @type {import('next').NextConfig} */
const nextConfig = {
  // NOTE: Static export is kept for GitHub Pages compatibility.
  // If you deploy to Vercel/Railway, remove `output: 'export'` to enable API routes.
  output: 'export',
  trailingSlash: true,
  basePath: process.env.NODE_ENV === 'production' ? '/AI-Doctor-Assistance-82' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/AI-Doctor-Assistance-82/' : '',
  images: {
    unoptimized: true,
    loader: 'custom',
    loaderFile: './lib/image-loader.js',
  },
  eslint: {
    // TODO: Fix lint errors and remove this
    ignoreDuringBuilds: true,
  },
  typescript: {
    // TODO: Fix type errors and remove this
    ignoreBuildErrors: true,
  },
}

export default nextConfig
