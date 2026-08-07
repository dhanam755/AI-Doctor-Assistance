import os from 'os';
import path from 'path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.VERCEL ? undefined : 'node_modules/.cache/next',
  trailingSlash: true,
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
